"use client"

import { AppShell } from "@/components/layouts/app-shell"
import { useData } from "@/lib/data-context"
import { EmptyState } from "@/components/ui/empty-state"
import { UserCog, Mail, Users, Plus, Edit, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useState, useCallback } from "react"
import type { StaffMember } from "@/lib/types"
import { toast } from "sonner"

export default function StaffPage() {
  const { staff, addStaff, updateStaff, clients } = useData()
  const router = useRouter()

  // Dialog state
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null)

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "RBT" as "BCBA" | "RBT" | "Admin",
  })

  const resetForm = useCallback(() => {
    setFormData({ name: "", email: "", role: "RBT" })
  }, [])

  const handleAddStaff = useCallback(() => {
    if (!formData.name.trim() || !formData.email.trim()) {
      toast.error("Please fill in all required fields")
      return
    }

    const newStaff: StaffMember = {
      id: `staff-${Date.now()}`,
      name: formData.name.trim(),
      email: formData.email.trim(),
      role: formData.role,
      avatar: "",
      caseload: [],
    }

    addStaff(newStaff)
    toast.success(`${newStaff.name} added to staff`)
    resetForm()
    setIsAddDialogOpen(false)
  }, [formData, addStaff, resetForm])

  const handleEditStaff = useCallback(() => {
    if (!editingStaff || !formData.name.trim() || !formData.email.trim()) {
      toast.error("Please fill in all required fields")
      return
    }

    const updatedStaff: StaffMember = {
      ...editingStaff,
      name: formData.name.trim(),
      email: formData.email.trim(),
      role: formData.role,
    }

    updateStaff(updatedStaff)
    toast.success(`${updatedStaff.name} updated`)
    setIsEditDialogOpen(false)
    setEditingStaff(null)
    resetForm()
  }, [editingStaff, formData, updateStaff, resetForm])

  const openEditDialog = useCallback((member: StaffMember) => {
    setEditingStaff(member)
    setFormData({
      name: member.name,
      email: member.email,
      role: member.role,
    })
    setIsEditDialogOpen(true)
  }, [])

  // Staff Form Component (used in both Add and Edit dialogs)
  const StaffForm = () => (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Full Name *</Label>
        <Input
          id="name"
          placeholder="Enter staff name"
          value={formData.name}
          onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email *</Label>
        <Input
          id="email"
          type="email"
          placeholder="email@example.com"
          value={formData.email}
          onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="role">Role *</Label>
        <Select
          value={formData.role}
          onValueChange={(value) => setFormData((prev) => ({ ...prev, role: value as "BCBA" | "RBT" | "Admin" }))}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="BCBA">BCBA</SelectItem>
            <SelectItem value="RBT">RBT</SelectItem>
            <SelectItem value="Admin">Admin</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  )

  if (staff.length === 0) {
    return (
      <AppShell showAssistant={false}>
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <EmptyState
            icon={UserCog}
            title="No Staff Members"
            description="Add your first staff member or generate synthetic data in Settings."
            actionLabel="Add Staff Member"
            onAction={() => {
              resetForm()
              setIsAddDialogOpen(true)
            }}
          />
          <Button variant="outline" onClick={() => router.push("/settings")}>
            Go to Settings
          </Button>
        </div>

        {/* Add Staff Dialog */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5 text-teal-600" />
                Add Staff Member
              </DialogTitle>
            </DialogHeader>
            <StaffForm />
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddStaff} className="bg-teal-600 hover:bg-teal-700">
                Add Staff
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </AppShell>
    )
  }

  return (
    <AppShell showAssistant={false}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Staff</h1>
            <p className="text-muted-foreground">Manage your clinical team</p>
          </div>
          <Button
            onClick={() => {
              resetForm()
              setIsAddDialogOpen(true)
            }}
            className="bg-teal-600 hover:bg-teal-700 gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Staff
          </Button>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {staff.map((member) => (
            <Card
              key={member.id}
              className="hover:shadow-md transition-shadow cursor-pointer group"
              onClick={() => openEditDialog(member)}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-11 w-11 ring-2 ring-slate-100">
                    <AvatarImage src={member.avatar || "/placeholder.svg"} />
                    <AvatarFallback
                      className={member.role === "BCBA" ? "bg-teal-600 text-white" : "bg-slate-600 text-white"}
                    >
                      {member.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-sm truncate">{member.name}</p>
                      <Badge
                        className={
                          member.role === "BCBA"
                            ? "bg-teal-100 text-teal-700 hover:bg-teal-100 border-teal-300"
                            : member.role === "RBT"
                              ? "bg-blue-100 text-blue-700 hover:bg-blue-100 border-blue-300"
                              : "bg-slate-100 text-slate-700 hover:bg-slate-100 border-slate-300"
                        }
                        variant="outline"
                      >
                        {member.role}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                      <Mail className="w-3 h-3" />
                      <span className="truncate">{member.email}</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                      <Users className="w-3 h-3" />
                      <span>{member.caseload.length} clients</span>
                    </div>
                  </div>
                  <Edit className="h-4 w-4 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Add Staff Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-teal-600" />
              Add Staff Member
            </DialogTitle>
          </DialogHeader>
          <StaffForm />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddStaff} className="bg-teal-600 hover:bg-teal-700">
              Add Staff
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Staff Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5 text-teal-600" />
              Edit Staff Member
            </DialogTitle>
          </DialogHeader>
          <StaffForm />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditStaff} className="bg-teal-600 hover:bg-teal-700">
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  )
}
