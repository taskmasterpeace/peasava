"use client"

import { AppShell } from "@/components/layouts/app-shell"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  Calendar,
  FileText,
  UserCog,
  Settings,
  AlertTriangle,
  TrendingUp,
  Clock,
  Plus,
  Minus,
  Check,
  X,
  HelpCircle,
  Zap
} from "lucide-react"

export default function HelpPage() {
  return (
    <AppShell>
      <div className="max-w-4xl mx-auto p-6 space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-foreground">Welcome to ABA Vantage</h1>
          <p className="text-muted-foreground text-lg">
            Your complete guide to using the clinical ABA management platform
          </p>
        </div>

        {/* Quick Start */}
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              Quick Start Guide
            </CardTitle>
            <CardDescription>Get up and running in 5 minutes</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex items-start gap-3">
                <div className="bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">1</div>
                <div>
                  <p className="font-medium">View Your Dashboard</p>
                  <p className="text-sm text-muted-foreground">See alerts, stats, and today&apos;s schedule at a glance</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">2</div>
                <div>
                  <p className="font-medium">Check Your Clients</p>
                  <p className="text-sm text-muted-foreground">Review client profiles and their behavior targets</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">3</div>
                <div>
                  <p className="font-medium">Run a Session</p>
                  <p className="text-sm text-muted-foreground">Collect data using frequency counters or trial buttons</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">4</div>
                <div>
                  <p className="font-medium">Review Progress</p>
                  <p className="text-sm text-muted-foreground">Check graphs and generate reports</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Sections */}
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold">How Everything Works</h2>

          <Accordion type="single" collapsible className="space-y-4">
            {/* Dashboard */}
            <AccordionItem value="dashboard" className="border rounded-lg px-4">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-3">
                  <LayoutDashboard className="h-5 w-5 text-primary" />
                  <span className="font-medium">Dashboard</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground space-y-3 pb-4">
                <p>The Dashboard is your home base. When you log in, this is what you see first.</p>
                <ul className="list-disc list-inside space-y-2 ml-2">
                  <li><strong>Alert Banners</strong> - Yellow and red banners at the top warn you about clients who need attention. A &quot;stalled&quot; client hasn&apos;t made progress recently. A &quot;variance&quot; client has inconsistent results.</li>
                  <li><strong>Statistics Cards</strong> - Four boxes showing your total active clients, sessions today, mastery rate, and alert count.</li>
                  <li><strong>Progress Graph</strong> - A visual chart showing how a client is doing over time. You can switch between clients and different skills.</li>
                  <li><strong>Today&apos;s Schedule</strong> - Color-coded blocks showing who&apos;s coming in and when.</li>
                </ul>
              </AccordionContent>
            </AccordionItem>

            {/* Clients */}
            <AccordionItem value="clients" className="border rounded-lg px-4">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-primary" />
                  <span className="font-medium">Clients</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground space-y-3 pb-4">
                <p>The Clients page shows everyone in your caseload.</p>
                <ul className="list-disc list-inside space-y-2 ml-2">
                  <li><strong>Client List</strong> - Each client shows their name, date of birth, insurance, and a colored status badge.</li>
                  <li><strong>Status Badges</strong>:
                    <ul className="list-disc list-inside ml-6 mt-1">
                      <li><span className="text-green-600 font-medium">Mastery</span> (green) - Client is making good progress</li>
                      <li><span className="text-amber-600 font-medium">Stalled</span> (yellow/orange) - Progress has stopped</li>
                      <li><span className="text-red-600 font-medium">Variance</span> (red) - Results are all over the place</li>
                    </ul>
                  </li>
                  <li><strong>Search</strong> - Type a name in the search box to find someone quickly.</li>
                  <li><strong>+ New Button</strong> - Click this to add a new client to your practice.</li>
                </ul>
                <p className="mt-2">Click on any client&apos;s name to see their full profile, including all their behavior targets, session history, and clinical notes.</p>
              </AccordionContent>
            </AccordionItem>

            {/* Session Runner */}
            <AccordionItem value="session" className="border rounded-lg px-4">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-3">
                  <ClipboardList className="h-5 w-5 text-primary" />
                  <span className="font-medium">Session Runner (Data Collection)</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground space-y-3 pb-4">
                <p>This is where therapists collect data during sessions. It&apos;s the most important part of the app.</p>

                <div className="bg-muted/50 p-3 rounded-lg">
                  <p className="font-medium text-foreground mb-2">How to Use:</p>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>Select a client from the dropdown (or it auto-selects if you came from their profile)</li>
                    <li>Click &quot;Start Session&quot; to begin the timer</li>
                    <li>Use the buttons to record data as you work with the client</li>
                    <li>Click &quot;End Session&quot; when finished</li>
                  </ol>
                </div>

                <p className="font-medium text-foreground mt-4">Data Collection Types:</p>
                <ul className="list-disc list-inside space-y-2 ml-2">
                  <li className="flex items-start gap-2">
                    <span><strong>Frequency Counter</strong> - Has a big number with <Plus className="inline h-4 w-4" /> and <Minus className="inline h-4 w-4" /> buttons. Tap + each time the behavior happens. Good for counting mand requests, echoics, or problem behaviors.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span><strong>Trial-Based (Correct/Incorrect)</strong> - Has a green <Check className="inline h-4 w-4 text-green-600" /> Correct button and red <X className="inline h-4 w-4 text-red-600" /> Incorrect button. Tap the right one after each trial. The percentage calculates automatically.</span>
                  </li>
                  <li><strong>Duration Timer</strong> - Start/stop buttons to measure how long something lasts.</li>
                </ul>

                <div className="bg-red-50 border border-red-200 p-3 rounded-lg mt-4">
                  <p className="font-medium text-red-800 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4" />
                    Crisis Mode
                  </p>
                  <p className="text-red-700 text-sm mt-1">
                    If a behavioral crisis happens (aggression, self-injury, severe tantrum), tap the red CRISIS button in the top corner. This opens a special screen to document the incident. Tap it again when the crisis ends.
                  </p>
                </div>

                <p className="mt-4"><strong>Auto-Save:</strong> Your data saves automatically every 30 seconds. If the page closes by accident, your work is safe.</p>
              </AccordionContent>
            </AccordionItem>

            {/* Schedule */}
            <AccordionItem value="schedule" className="border rounded-lg px-4">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-primary" />
                  <span className="font-medium">Schedule</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground space-y-3 pb-4">
                <p>A calendar showing all scheduled sessions and appointments.</p>
                <ul className="list-disc list-inside space-y-2 ml-2">
                  <li><strong>Week View</strong> - See one week at a time with hours on the left. Appointments show as colored blocks.</li>
                  <li><strong>Month View</strong> - Traditional monthly calendar. Days with sessions show dots.</li>
                  <li><strong>Agenda View</strong> - A simple list of upcoming appointments in order.</li>
                </ul>
                <p>Click on any appointment to see details like which client, which therapist, and any notes.</p>
              </AccordionContent>
            </AccordionItem>

            {/* Reports */}
            <AccordionItem value="reports" className="border rounded-lg px-4">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-primary" />
                  <span className="font-medium">Reports</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground space-y-3 pb-4">
                <p>Generate clinical reports for insurance, parents, or your records.</p>
                <ul className="list-disc list-inside space-y-2 ml-2">
                  <li>Select a client and date range</li>
                  <li>Choose what data to include</li>
                  <li>The AI assistant can help draft the report</li>
                  <li>Review, edit, and export as PDF</li>
                </ul>
              </AccordionContent>
            </AccordionItem>

            {/* Staff */}
            <AccordionItem value="staff" className="border rounded-lg px-4">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-3">
                  <UserCog className="h-5 w-5 text-primary" />
                  <span className="font-medium">Staff</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground space-y-3 pb-4">
                <p>Manage your team of therapists and supervisors.</p>
                <ul className="list-disc list-inside space-y-2 ml-2">
                  <li><strong>BCBA</strong> - Board Certified Behavior Analysts who supervise treatment</li>
                  <li><strong>RBT</strong> - Registered Behavior Technicians who run direct sessions</li>
                  <li><strong>Admin</strong> - Office staff who handle scheduling</li>
                </ul>
                <p>Each staff member shows their credentials, assigned clients, and schedule.</p>
              </AccordionContent>
            </AccordionItem>

            {/* Settings */}
            <AccordionItem value="settings" className="border rounded-lg px-4">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-3">
                  <Settings className="h-5 w-5 text-primary" />
                  <span className="font-medium">Settings</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground space-y-3 pb-4">
                <p>Configure the app to work the way you want.</p>
                <ul className="list-disc list-inside space-y-2 ml-2">
                  <li><strong>Data Management</strong> - Export data, clear demo data, or switch between demo and live modes</li>
                  <li><strong>Notifications</strong> - Control which alerts you see</li>
                  <li><strong>Appearance</strong> - Light mode, dark mode, or automatic</li>
                  <li><strong>Account</strong> - Change password, update email</li>
                </ul>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        {/* Understanding the Data */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Understanding Client Progress
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
                <p className="font-semibold text-green-800">Mastery</p>
                <p className="text-sm text-green-700 mt-1">
                  Client is consistently hitting their targets. Goals may be ready to advance to the next level.
                </p>
              </div>
              <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
                <p className="font-semibold text-amber-800">Stalled</p>
                <p className="text-sm text-amber-700 mt-1">
                  Progress has plateaued. May need to review the teaching approach or break down the skill differently.
                </p>
              </div>
              <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
                <p className="font-semibold text-red-800">Variance</p>
                <p className="text-sm text-red-700 mt-1">
                  Results are inconsistent. Check if something in the environment is affecting performance.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Demo Mode Notice */}
        <Card className="border-amber-200 bg-amber-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-800">
              <HelpCircle className="h-5 w-5" />
              About Demo Mode
            </CardTitle>
          </CardHeader>
          <CardContent className="text-amber-700">
            <p>
              You&apos;re currently viewing the app with <strong>demonstration data</strong> - fake clients and sessions
              so you can explore every feature safely. Nothing you do here affects real information.
            </p>
            <p className="mt-2">
              When you&apos;re ready to use real data, go to <strong>Settings</strong> and connect to your database.
            </p>
          </CardContent>
        </Card>

        {/* Version Info */}
        <div className="text-center text-sm text-muted-foreground pt-8 border-t">
          <p>ABA Vantage v0.1 (Alpha)</p>
          <p className="mt-1">Built for Peanut by Machine King Labs</p>
        </div>
      </div>
    </AppShell>
  )
}
