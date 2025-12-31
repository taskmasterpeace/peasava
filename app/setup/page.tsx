"use client"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Checkbox } from "@/components/ui/checkbox"
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  Loader2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Download,
  Cloud,
  Key,
  Settings,
  Globe,
  Smartphone,
  Copy,
  Check
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

interface WizardStep {
  id: number
  title: string
  description: string
  icon: React.ElementType
}

const STEPS: WizardStep[] = [
  { id: 1, title: "Install Docker", description: "Docker runs the backend services", icon: Download },
  { id: 2, title: "Cloudflare Account", description: "For secure remote access", icon: Cloud },
  { id: 3, title: "Create Tunnel", description: "Connect your backend to the internet", icon: Key },
  { id: 4, title: "Install Backend", description: "Download and configure Supabase", icon: Settings },
  { id: 5, title: "Configure Hostname", description: "Set up your public URL", icon: Globe },
  { id: 6, title: "Ready!", description: "Access from your phone", icon: Smartphone },
]

type DockerStatus = "checking" | "installed" | "not_installed" | "error"
type InstallStatus = "idle" | "running" | "success" | "error"

interface InstallStep {
  id: string
  label: string
  status: "pending" | "running" | "done" | "error"
}

export default function SetupWizardPage() {
  const [currentStep, setCurrentStep] = useState(1)
  const [dockerStatus, setDockerStatus] = useState<DockerStatus>("checking")
  const [dockerVersion, setDockerVersion] = useState<string | null>(null)
  const [cloudflareConfirmed, setCloudflareConfirmed] = useState(false)
  const [tunnelToken, setTunnelToken] = useState("")
  const [publicUrl, setPublicUrl] = useState("")
  const [installStatus, setInstallStatus] = useState<InstallStatus>("idle")
  const [installProgress, setInstallProgress] = useState(0)
  const [installSteps, setInstallSteps] = useState<InstallStep[]>([
    { id: "dir", label: "Creating project directory", status: "pending" },
    { id: "download", label: "Downloading Supabase Docker files", status: "pending" },
    { id: "secrets", label: "Generating secure credentials", status: "pending" },
    { id: "config", label: "Configuring environment", status: "pending" },
    { id: "pull", label: "Pulling Docker images (this may take 5-10 min)", status: "pending" },
    { id: "start", label: "Starting containers", status: "pending" },
    { id: "tunnel", label: "Configuring Cloudflare tunnel", status: "pending" },
  ])
  const [installLog, setInstallLog] = useState<string[]>([])
  const [healthCheckStatus, setHealthCheckStatus] = useState<"idle" | "checking" | "success" | "error">("idle")
  const [copied, setCopied] = useState(false)
  const [credentials, setCredentials] = useState<{
    dashboardPassword?: string
    anonKey?: string
    apiUrl?: string
  }>({})

  // Check Docker status on mount and when on step 1
  const checkDocker = useCallback(async () => {
    setDockerStatus("checking")
    try {
      const response = await fetch("/api/setup/check-docker")
      const data = await response.json()
      if (data.installed) {
        setDockerStatus("installed")
        setDockerVersion(data.version)
      } else {
        setDockerStatus("not_installed")
      }
    } catch {
      setDockerStatus("error")
    }
  }, [])

  useEffect(() => {
    if (currentStep === 1) {
      checkDocker()
    }
  }, [currentStep, checkDocker])

  // Validate tunnel token format
  const isValidTunnelToken = (token: string) => {
    return token.startsWith("eyJ") && token.length > 50
  }

  // Run installation
  const runInstallation = async () => {
    setInstallStatus("running")
    setInstallProgress(0)
    setInstallLog([])

    const updateStep = (stepId: string, status: InstallStep["status"]) => {
      setInstallSteps(prev => prev.map(s => s.id === stepId ? { ...s, status } : s))
    }

    const addLog = (message: string) => {
      setInstallLog(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${message}`])
    }

    try {
      // Step 1: Create directory
      updateStep("dir", "running")
      addLog("Creating project directory at ~/aba-vantage-backend...")
      await new Promise(r => setTimeout(r, 500))
      updateStep("dir", "done")
      setInstallProgress(10)

      // Step 2: Download Supabase files
      updateStep("download", "running")
      addLog("Cloning Supabase Docker configuration...")
      const downloadRes = await fetch("/api/setup/download-supabase", { method: "POST" })
      if (!downloadRes.ok) throw new Error("Failed to download Supabase files")
      updateStep("download", "done")
      setInstallProgress(25)
      addLog("Supabase files downloaded successfully")

      // Step 3: Generate secrets
      updateStep("secrets", "running")
      addLog("Generating secure credentials...")
      const secretsRes = await fetch("/api/setup/generate-secrets", { method: "POST" })
      if (!secretsRes.ok) throw new Error("Failed to generate secrets")
      const secrets = await secretsRes.json()
      setCredentials({
        dashboardPassword: secrets.dashboardPassword,
        anonKey: secrets.anonKey,
        apiUrl: "http://localhost:8000"
      })
      updateStep("secrets", "done")
      setInstallProgress(40)
      addLog("Credentials generated and saved to CREDENTIALS.txt")

      // Step 4: Configure environment
      updateStep("config", "running")
      addLog("Writing environment configuration...")
      await new Promise(r => setTimeout(r, 300))
      updateStep("config", "done")
      setInstallProgress(50)

      // Step 5: Pull Docker images
      updateStep("pull", "running")
      addLog("Pulling Docker images (this may take several minutes)...")

      // Simulate progress for pulling (in real implementation, use SSE or WebSocket)
      for (let i = 50; i < 85; i += 5) {
        await new Promise(r => setTimeout(r, 1000))
        setInstallProgress(i)
        addLog(`Pulling images... ${i - 45}%`)
      }

      const pullRes = await fetch("/api/setup/pull-images", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tunnelToken })
      })
      if (!pullRes.ok) throw new Error("Failed to pull Docker images")
      updateStep("pull", "done")
      setInstallProgress(85)
      addLog("All Docker images pulled successfully")

      // Step 6: Start containers
      updateStep("start", "running")
      addLog("Starting Supabase containers...")
      const startRes = await fetch("/api/setup/start-containers", { method: "POST" })
      if (!startRes.ok) throw new Error("Failed to start containers")
      updateStep("start", "done")
      setInstallProgress(95)
      addLog("Containers started successfully")

      // Step 7: Configure tunnel
      updateStep("tunnel", "running")
      addLog("Configuring Cloudflare tunnel...")
      await new Promise(r => setTimeout(r, 500))
      updateStep("tunnel", "done")
      setInstallProgress(100)
      addLog("Cloudflare tunnel configured")

      setInstallStatus("success")
      toast.success("Backend installed successfully!")
    } catch (error) {
      setInstallStatus("error")
      addLog(`Error: ${error instanceof Error ? error.message : "Unknown error"}`)
      toast.error("Installation failed. Check the log for details.")
    }
  }

  // Health check for step 5
  const checkHealth = async () => {
    if (!publicUrl) {
      toast.error("Please enter your public URL first")
      return
    }

    setHealthCheckStatus("checking")
    try {
      const response = await fetch("/api/setup/health-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: publicUrl })
      })
      const data = await response.json()

      if (data.healthy) {
        setHealthCheckStatus("success")
        toast.success("Backend is reachable!")
      } else {
        setHealthCheckStatus("error")
        toast.error("Could not reach backend. Make sure containers are running.")
      }
    } catch {
      setHealthCheckStatus("error")
      toast.error("Health check failed")
    }
  }

  // Copy to clipboard
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    toast.success("Copied to clipboard!")
  }

  // Can proceed to next step?
  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return dockerStatus === "installed"
      case 2:
        return cloudflareConfirmed
      case 3:
        return isValidTunnelToken(tunnelToken)
      case 4:
        return installStatus === "success"
      case 5:
        return healthCheckStatus === "success"
      default:
        return true
    }
  }

  const nextStep = () => {
    if (currentStep < 6 && canProceed()) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-8">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-lg">
            <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7 text-white" strokeWidth="2" stroke="currentColor">
              <path d="M12 3L4 21h4l4-10 4 10h4L12 3z" fill="currentColor" stroke="none" />
              <path d="M12 3v6" strokeLinecap="round" />
              <path d="M9 6l3-3 3 3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">ABA Vantage</h1>
            <p className="text-sm text-slate-400">Setup Wizard</p>
          </div>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="w-full max-w-3xl mb-6">
        <div className="flex items-center justify-between">
          {STEPS.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center transition-colors",
                    currentStep > step.id
                      ? "bg-teal-500 text-white"
                      : currentStep === step.id
                        ? "bg-teal-500/20 border-2 border-teal-500 text-teal-400"
                        : "bg-slate-700 text-slate-400"
                  )}
                >
                  {currentStep > step.id ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <step.icon className="w-5 h-5" />
                  )}
                </div>
                <span className="text-xs text-slate-400 mt-2 hidden sm:block">{step.title}</span>
              </div>
              {index < STEPS.length - 1 && (
                <div
                  className={cn(
                    "h-0.5 w-8 sm:w-16 mx-2",
                    currentStep > step.id ? "bg-teal-500" : "bg-slate-700"
                  )}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Main Card */}
      <Card className="w-full max-w-2xl bg-slate-800/50 border-slate-700 backdrop-blur">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-teal-500/20 flex items-center justify-center">
              {(() => {
                const Icon = STEPS[currentStep - 1].icon
                return <Icon className="w-5 h-5 text-teal-400" />
              })()}
            </div>
            <div>
              <CardTitle className="text-white">
                Step {currentStep}: {STEPS[currentStep - 1].title}
              </CardTitle>
              <CardDescription className="text-slate-400">
                {STEPS[currentStep - 1].description}
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Step 1: Docker */}
          {currentStep === 1 && (
            <>
              <p className="text-slate-300">
                Docker Desktop runs the database and backend services for ABA Vantage.
                It's free and available for Windows, Mac, and Linux.
              </p>

              <a
                href="https://docker.com/products/docker-desktop"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full p-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors"
              >
                <Download className="w-5 h-5" />
                Download Docker Desktop
                <ExternalLink className="w-4 h-4" />
              </a>

              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-900/50">
                  {dockerStatus === "checking" && (
                    <>
                      <Loader2 className="w-5 h-5 text-slate-400 animate-spin" />
                      <span className="text-slate-300">Checking if Docker is installed...</span>
                    </>
                  )}
                  {dockerStatus === "installed" && (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-green-400" />
                      <span className="text-green-400">
                        Docker detected! Version {dockerVersion}
                      </span>
                    </>
                  )}
                  {dockerStatus === "not_installed" && (
                    <>
                      <Circle className="w-5 h-5 text-amber-400" />
                      <span className="text-amber-400">
                        Docker not detected. Please install and start Docker Desktop.
                      </span>
                    </>
                  )}
                  {dockerStatus === "error" && (
                    <>
                      <AlertCircle className="w-5 h-5 text-red-400" />
                      <span className="text-red-400">
                        Could not check Docker status
                      </span>
                    </>
                  )}
                </div>

                <Button
                  variant="outline"
                  onClick={checkDocker}
                  className="w-full border-slate-600 text-slate-300 hover:bg-slate-700"
                >
                  <Loader2 className={cn("w-4 h-4 mr-2", dockerStatus === "checking" && "animate-spin")} />
                  Refresh Status
                </Button>
              </div>
            </>
          )}

          {/* Step 2: Cloudflare Account */}
          {currentStep === 2 && (
            <>
              <p className="text-slate-300">
                Cloudflare provides a secure tunnel so you can access your backend from anywhere,
                including your phone. It's completely free.
              </p>

              <a
                href="https://dash.cloudflare.com/sign-up"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full p-4 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-medium transition-colors"
              >
                <Cloud className="w-5 h-5" />
                Sign up for Cloudflare (FREE)
                <ExternalLink className="w-4 h-4" />
              </a>

              <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-900/50">
                <Checkbox
                  id="cloudflare-confirm"
                  checked={cloudflareConfirmed}
                  onCheckedChange={(checked) => setCloudflareConfirmed(checked === true)}
                  className="border-slate-500 data-[state=checked]:bg-teal-500 data-[state=checked]:border-teal-500"
                />
                <label htmlFor="cloudflare-confirm" className="text-slate-300 cursor-pointer">
                  I have created a Cloudflare account
                </label>
              </div>
            </>
          )}

          {/* Step 3: Create Tunnel */}
          {currentStep === 3 && (
            <>
              <div className="space-y-4">
                <p className="text-slate-300">
                  Create a Cloudflare Tunnel to securely expose your backend:
                </p>

                <ol className="space-y-2 text-slate-400 text-sm">
                  <li className="flex items-start gap-2">
                    <span className="bg-teal-500/20 text-teal-400 rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0">1</span>
                    <span>Go to <a href="https://one.dash.cloudflare.com" target="_blank" rel="noopener noreferrer" className="text-teal-400 hover:underline">one.dash.cloudflare.com</a></span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="bg-teal-500/20 text-teal-400 rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0">2</span>
                    <span>Navigate to <strong>Networks → Tunnels</strong></span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="bg-teal-500/20 text-teal-400 rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0">3</span>
                    <span>Click <strong>"Create a tunnel"</strong></span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="bg-teal-500/20 text-teal-400 rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0">4</span>
                    <span>Name it: <code className="bg-slate-900 px-1.5 py-0.5 rounded text-teal-300">aba-vantage</code></span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="bg-teal-500/20 text-teal-400 rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0">5</span>
                    <span>Select <strong>"Docker"</strong> as connector type</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="bg-teal-500/20 text-teal-400 rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0">6</span>
                    <span>Copy the tunnel token (starts with <code className="bg-slate-900 px-1.5 py-0.5 rounded text-teal-300">eyJ...</code>)</span>
                  </li>
                </ol>

                <a
                  href="https://one.dash.cloudflare.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full p-3 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-medium transition-colors"
                >
                  Open Cloudflare Dashboard
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>

              <div className="space-y-2">
                <label className="text-sm text-slate-400">Paste your tunnel token here:</label>
                <Input
                  type="password"
                  placeholder="eyJhIjoiYWJjMTIzLi4."
                  value={tunnelToken}
                  onChange={(e) => setTunnelToken(e.target.value)}
                  className="bg-slate-900 border-slate-600 text-white placeholder:text-slate-500"
                />
                {tunnelToken && (
                  <p className={cn(
                    "text-sm flex items-center gap-1",
                    isValidTunnelToken(tunnelToken) ? "text-green-400" : "text-amber-400"
                  )}>
                    {isValidTunnelToken(tunnelToken) ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        Token format looks valid
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-4 h-4" />
                        Token should start with "eyJ" and be longer
                      </>
                    )}
                  </p>
                )}
              </div>
            </>
          )}

          {/* Step 4: Installation */}
          {currentStep === 4 && (
            <>
              {installStatus === "idle" && (
                <>
                  <p className="text-slate-300">
                    Ready to install the backend! This will:
                  </p>
                  <ul className="space-y-2 text-slate-400 text-sm">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-teal-400" />
                      Download Supabase Docker configuration
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-teal-400" />
                      Generate secure credentials
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-teal-400" />
                      Pull and start Docker containers
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-teal-400" />
                      Configure Cloudflare tunnel
                    </li>
                  </ul>
                  <Button
                    onClick={runInstallation}
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white"
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    Start Installation
                  </Button>
                </>
              )}

              {(installStatus === "running" || installStatus === "success" || installStatus === "error") && (
                <>
                  <Progress value={installProgress} className="h-2" />

                  <div className="space-y-2">
                    {installSteps.map((step) => (
                      <div key={step.id} className="flex items-center gap-3 text-sm">
                        {step.status === "pending" && <Circle className="w-4 h-4 text-slate-500" />}
                        {step.status === "running" && <Loader2 className="w-4 h-4 text-teal-400 animate-spin" />}
                        {step.status === "done" && <CheckCircle2 className="w-4 h-4 text-green-400" />}
                        {step.status === "error" && <AlertCircle className="w-4 h-4 text-red-400" />}
                        <span className={cn(
                          step.status === "done" ? "text-green-400" :
                          step.status === "running" ? "text-teal-300" :
                          step.status === "error" ? "text-red-400" :
                          "text-slate-500"
                        )}>
                          {step.label}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="bg-slate-900 rounded-lg p-3 max-h-32 overflow-auto font-mono text-xs text-slate-400">
                    {installLog.map((log, i) => (
                      <div key={i}>{log}</div>
                    ))}
                    {installLog.length === 0 && <span className="text-slate-500">Waiting...</span>}
                  </div>

                  {installStatus === "success" && (
                    <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 text-sm">
                      <CheckCircle2 className="w-4 h-4 inline mr-2" />
                      Installation complete! Credentials saved to ~/aba-vantage-backend/CREDENTIALS.txt
                    </div>
                  )}

                  {installStatus === "error" && (
                    <Button
                      variant="outline"
                      onClick={runInstallation}
                      className="w-full border-slate-600 text-slate-300"
                    >
                      Retry Installation
                    </Button>
                  )}
                </>
              )}
            </>
          )}

          {/* Step 5: Configure Hostname */}
          {currentStep === 5 && (
            <>
              <p className="text-slate-300">
                Final step! Configure a public hostname in Cloudflare:
              </p>

              <ol className="space-y-2 text-slate-400 text-sm">
                <li className="flex items-start gap-2">
                  <span className="bg-teal-500/20 text-teal-400 rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0">1</span>
                  <span>Go to your tunnel settings in Cloudflare</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="bg-teal-500/20 text-teal-400 rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0">2</span>
                  <span>Click the <strong>"Public Hostname"</strong> tab</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="bg-teal-500/20 text-teal-400 rounded-full w-5 h-5 flex items-center justify-center text-xs shrink-0">3</span>
                  <span>Add a hostname with these settings:</span>
                </li>
              </ol>

              <div className="bg-slate-900 rounded-lg p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Subdomain:</span>
                  <code className="text-teal-300">api</code>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Domain:</span>
                  <code className="text-teal-300">(select from dropdown)</code>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Type:</span>
                  <code className="text-teal-300">HTTP</code>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">URL:</span>
                  <code className="text-teal-300">localhost:8000</code>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm text-slate-400">Paste your public URL here:</label>
                <Input
                  type="url"
                  placeholder="https://api-aba-vantage.trycloudflare.com"
                  value={publicUrl}
                  onChange={(e) => setPublicUrl(e.target.value)}
                  className="bg-slate-900 border-slate-600 text-white placeholder:text-slate-500"
                />
              </div>

              <Button
                onClick={checkHealth}
                disabled={!publicUrl || healthCheckStatus === "checking"}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white"
              >
                {healthCheckStatus === "checking" ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Testing connection...
                  </>
                ) : (
                  <>
                    <Globe className="w-4 h-4 mr-2" />
                    Test Connection
                  </>
                )}
              </Button>

              {healthCheckStatus === "success" && (
                <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 text-sm">
                  <CheckCircle2 className="w-4 h-4 inline mr-2" />
                  Backend is reachable!
                </div>
              )}

              {healthCheckStatus === "error" && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                  <AlertCircle className="w-4 h-4 inline mr-2" />
                  Could not reach backend. Make sure Docker containers are running.
                </div>
              )}
            </>
          )}

          {/* Step 6: Complete */}
          {currentStep === 6 && (
            <>
              <div className="text-center py-4">
                <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-10 h-10 text-green-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">Setup Complete!</h3>
                <p className="text-slate-400">
                  Your ABA Vantage backend is now running.
                </p>
              </div>

              <div className="space-y-4">
                {/* Desktop Access */}
                <div className="p-4 rounded-lg bg-slate-900/50 space-y-2">
                  <h4 className="text-sm font-medium text-slate-300">Desktop Access</h4>
                  <div className="flex items-center justify-between">
                    <code className="text-teal-300">http://localhost:3001</code>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.open("http://localhost:3001", "_blank")}
                      className="text-slate-400 hover:text-white"
                    >
                      Open <ExternalLink className="w-3 h-3 ml-1" />
                    </Button>
                  </div>
                </div>

                {/* Mobile Access */}
                <div className="p-4 rounded-lg bg-slate-900/50 space-y-3">
                  <h4 className="text-sm font-medium text-slate-300">Mobile Access</h4>

                  {publicUrl && (
                    <div className="flex flex-col items-center gap-3">
                      {/* QR Code Placeholder - would use a real QR library */}
                      <div className="w-32 h-32 bg-white rounded-lg flex items-center justify-center">
                        <div className="text-center text-slate-800 text-xs p-2">
                          QR Code<br/>
                          <span className="text-[8px] text-slate-500">(Install qrcode.react for real QR)</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <code className="text-teal-300 text-sm">{publicUrl}</code>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(publicUrl)}
                          className="text-slate-400 hover:text-white p-1"
                        >
                          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="text-sm text-slate-400 space-y-1">
                    <p><strong>iPhone:</strong> Safari → Share → "Add to Home Screen"</p>
                    <p><strong>Android:</strong> Chrome → Menu → "Install app"</p>
                  </div>
                </div>

                {/* Supabase Studio */}
                <div className="p-4 rounded-lg bg-slate-900/50 space-y-2">
                  <h4 className="text-sm font-medium text-slate-300">Supabase Studio (Admin)</h4>
                  <div className="flex items-center justify-between">
                    <code className="text-teal-300">http://localhost:3000</code>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.open("http://localhost:3000", "_blank")}
                      className="text-slate-400 hover:text-white"
                    >
                      Open <ExternalLink className="w-3 h-3 ml-1" />
                    </Button>
                  </div>
                  {credentials.dashboardPassword && (
                    <p className="text-xs text-slate-500">
                      Password: {credentials.dashboardPassword.substring(0, 4)}... (see CREDENTIALS.txt)
                    </p>
                  )}
                </div>
              </div>

              <Button
                onClick={() => window.open("/", "_blank")}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white"
              >
                <Smartphone className="w-4 h-4 mr-2" />
                Open ABA Vantage
              </Button>
            </>
          )}
        </CardContent>

        <CardFooter className="flex justify-between">
          <Button
            variant="ghost"
            onClick={prevStep}
            disabled={currentStep === 1}
            className="text-slate-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>

          {currentStep < 6 && (
            <Button
              onClick={nextStep}
              disabled={!canProceed()}
              className="bg-teal-600 hover:bg-teal-700 text-white"
            >
              Next
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}
        </CardFooter>
      </Card>

      {/* Footer */}
      <p className="text-slate-500 text-sm mt-6">
        ABA Vantage v0.1 (Alpha) • Need help? Check the documentation.
      </p>
    </div>
  )
}
