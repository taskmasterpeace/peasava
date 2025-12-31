"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { ArrowLeft, ArrowRight, Check } from "lucide-react"
import { useData } from "@/lib/data-context"
import type { Client, DomainCategory } from "@/lib/types"

interface NewClientWizardProps {
  open: boolean
  onClose: () => void
}

const STEPS = ["Demographics", "Insurance", "Program Setup", "Review"]

const DOMAIN_OPTIONS: { id: DomainCategory; name: string; description: string }[] = [
  { id: "communication", name: "Communication", description: "Mands, tacts, intraverbals, echoics" },
  { id: "behavior", name: "Behavior Reduction", description: "Problem behaviors, replacement behaviors" },
  { id: "social", name: "Social Skills", description: "Peer interactions, play skills, joint attention" },
  { id: "adaptive", name: "Adaptive Skills", description: "Self-care, daily living, independence" },
]

export function NewClientWizard({ open, onClose }: NewClientWizardProps) {
  const { addClient } = useData()
  const [currentStep, setCurrentStep] = useState(0)
  const [formData, setFormData] = useState({
    name: "",
    dateOfBirth: "",
    diagnosis: "",
    parentName: "",
    insuranceProvider: "",
    insuranceId: "",
    authStart: "",
    authEnd: "",
    selectedDomains: [] as DomainCategory[],
  })

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep((prev) => prev + 1)
    }
  }

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1)
    }
  }

  const handleSubmit = () => {
    const newClient: Client = {
      id: `client-${Date.now()}`,
      name: formData.name,
      dateOfBirth: formData.dateOfBirth,
      diagnosis: formData.diagnosis,
      insuranceProvider: formData.insuranceProvider,
      assignedBCBA: "BCBA-001",
      assignedRBTs: [],
      status: "active",
      createdAt: new Date().toISOString(),
    }

    addClient(newClient)
    handleClose()
  }

  const handleClose = () => {
    setCurrentStep(0)
    setFormData({
      name: "",
      dateOfBirth: "",
      diagnosis: "",
      parentName: "",
      insuranceProvider: "",
      insuranceId: "",
      authStart: "",
      authEnd: "",
      selectedDomains: [],
    })
    onClose()
  }

  const toggleDomain = (domainId: DomainCategory) => {
    setFormData((prev) => ({
      ...prev,
      selectedDomains: prev.selectedDomains.includes(domainId)
        ? prev.selectedDomains.filter((d) => d !== domainId)
        : [...prev.selectedDomains, domainId],
    }))
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle>New Client Onboarding</DialogTitle>
        </DialogHeader>

        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-4 flex-shrink-0 overflow-x-auto pb-2">
          {STEPS.map((step, index) => (
            <div key={step} className="flex items-center flex-shrink-0">
              <div
                className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-medium ${
                  index <= currentStep ? "bg-teal-500 text-white" : "bg-gray-200 text-gray-500"
                }`}
              >
                {index < currentStep ? <Check className="h-3.5 w-3.5" /> : index + 1}
              </div>
              <span className={`ml-1.5 text-xs hidden sm:inline ${index === currentStep ? "font-semibold" : ""}`}>
                {step}
              </span>
              {index < STEPS.length - 1 && (
                <div
                  className={`w-6 sm:w-8 h-0.5 mx-1 sm:mx-2 ${index < currentStep ? "bg-teal-500" : "bg-gray-200"}`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div className="flex-1 overflow-y-auto px-1">
          <div className="space-y-3">
            {currentStep === 0 && (
              <>
                <div className="space-y-1.5">
                  <Label htmlFor="name" className="text-sm">
                    Client Name *
                  </Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="First Last"
                    className="h-9"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="dob" className="text-sm">
                    Date of Birth *
                  </Label>
                  <Input
                    id="dob"
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                    className="h-9"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="diagnosis" className="text-sm">
                    Diagnosis *
                  </Label>
                  <Select value={formData.diagnosis} onValueChange={(v) => setFormData({ ...formData, diagnosis: v })}>
                    <SelectTrigger className="h-9">
                      <SelectValue placeholder="Select diagnosis" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Autism Spectrum Disorder">Autism Spectrum Disorder</SelectItem>
                      <SelectItem value="Developmental Delay">Developmental Delay</SelectItem>
                      <SelectItem value="ADHD">ADHD</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="parent" className="text-sm">
                    Parent/Guardian Name
                  </Label>
                  <Input
                    id="parent"
                    value={formData.parentName}
                    onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                    placeholder="Parent name"
                    className="h-9"
                  />
                </div>
              </>
            )}

            {currentStep === 1 && (
              <>
                <div className="space-y-1.5">
                  <Label htmlFor="insurance" className="text-sm">
                    Insurance Provider *
                  </Label>
                  <Select
                    value={formData.insuranceProvider}
                    onValueChange={(v) => setFormData({ ...formData, insuranceProvider: v })}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue placeholder="Select provider" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Blue Cross Blue Shield">Blue Cross Blue Shield</SelectItem>
                      <SelectItem value="Aetna">Aetna</SelectItem>
                      <SelectItem value="UnitedHealthcare">UnitedHealthcare</SelectItem>
                      <SelectItem value="Cigna">Cigna</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="insuranceId" className="text-sm">
                    Insurance ID Number
                  </Label>
                  <Input
                    id="insuranceId"
                    value={formData.insuranceId}
                    onChange={(e) => setFormData({ ...formData, insuranceId: e.target.value })}
                    placeholder="ID Number"
                    className="h-9"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="authStart" className="text-sm">
                      Authorization Start
                    </Label>
                    <Input
                      id="authStart"
                      type="date"
                      value={formData.authStart}
                      onChange={(e) => setFormData({ ...formData, authStart: e.target.value })}
                      className="h-9"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="authEnd" className="text-sm">
                      Authorization End
                    </Label>
                    <Input
                      id="authEnd"
                      type="date"
                      value={formData.authEnd}
                      onChange={(e) => setFormData({ ...formData, authEnd: e.target.value })}
                      className="h-9"
                    />
                  </div>
                </div>
              </>
            )}

            {currentStep === 2 && (
              <div className="space-y-2.5">
                <p className="text-xs text-muted-foreground">
                  Select target domains to pre-populate the client dashboard
                </p>
                {DOMAIN_OPTIONS.map((domain) => (
                  <div key={domain.id} className="flex items-start space-x-2.5 p-2.5 border rounded-lg">
                    <Checkbox
                      id={domain.id}
                      checked={formData.selectedDomains.includes(domain.id)}
                      onCheckedChange={() => toggleDomain(domain.id)}
                    />
                    <div className="flex-1 min-w-0">
                      <Label htmlFor={domain.id} className="font-medium cursor-pointer text-sm">
                        {domain.name}
                      </Label>
                      <p className="text-xs text-muted-foreground leading-snug">{domain.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-3">
                <h3 className="font-semibold text-sm">Review Client Information</h3>
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between py-1.5 border-b">
                    <span className="text-muted-foreground">Name:</span>
                    <span className="font-medium">{formData.name}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b">
                    <span className="text-muted-foreground">Date of Birth:</span>
                    <span className="font-medium">{formData.dateOfBirth}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b">
                    <span className="text-muted-foreground">Diagnosis:</span>
                    <span className="font-medium">{formData.diagnosis}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b">
                    <span className="text-muted-foreground">Insurance:</span>
                    <span className="font-medium">{formData.insuranceProvider}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b">
                    <span className="text-muted-foreground">Selected Domains:</span>
                    <span className="font-medium">
                      {formData.selectedDomains.length > 0 ? formData.selectedDomains.join(", ") : "None"}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-4 pt-4 border-t flex-shrink-0">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 0}
            className="gap-1.5 h-9 bg-transparent"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Back</span>
          </Button>
          {currentStep < STEPS.length - 1 ? (
            <Button onClick={handleNext} className="gap-1.5 h-9">
              <span className="hidden sm:inline">Next</span>
              <span className="sm:hidden">Next</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} className="gap-1.5 h-9">
              <Check className="h-3.5 w-3.5" />
              Create Client
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
