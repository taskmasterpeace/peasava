"use client"

import { Card } from "@/components/ui/card"
import { AlertTriangle, AlertCircle, X } from "lucide-react"
import { useData } from "@/lib/data-context"
import { Button } from "@/components/ui/button"

export function AlertBanners() {
  const { alerts, dismissAlert } = useData()

  const activeAlerts = alerts.filter((alert) => !alert.dismissed)

  if (activeAlerts.length === 0) {
    return null
  }

  return (
    <div className="flex gap-2">
      {activeAlerts.map((alert) => {
        const isError = alert.type === "error"
        return (
          <Card
            key={alert.id}
            className={`flex-1 py-1.5 px-3 flex items-center gap-2.5 ${
              isError ? "border-red-200 bg-red-50" : "border-amber-200 bg-amber-50"
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${
                isError ? "bg-red-100" : "bg-amber-100"
              }`}
            >
              {isError ? (
                <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-semibold ${isError ? "text-red-700" : "text-amber-700"}`}>
                {isError ? "ALERT" : "WARNING"}: {alert.title}
                <span className={`font-normal ml-2 ${isError ? "text-red-600" : "text-amber-600"}`}>
                  {alert.description}
                </span>
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className={`h-5 w-5 flex-shrink-0 ${isError ? "hover:bg-red-100" : "hover:bg-amber-100"}`}
              onClick={() => dismissAlert(alert.id)}
            >
              <X className={`w-2.5 h-2.5 ${isError ? "text-red-600" : "text-amber-600"}`} />
            </Button>
          </Card>
        )
      })}
    </div>
  )
}
