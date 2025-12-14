"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Edit, Trash2, CheckCircle2, Circle, Clock, XCircle } from "lucide-react"
import { format } from "date-fns"
import { useToast } from "@/components/ui/use-toast"
import { DeleteConfirmDialog } from "@/components/delete-confirm-dialog"

interface Task {
  id: string
  title: string
  description: string | null
  status: "TODO" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED"
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT"
  dueDate: string | null
  category: string | null
  tags: string[]
  createdAt: string
  updatedAt: string
  aiSuggested: boolean
}

interface TaskListProps {
  tasks: Task[]
  onEdit: (task: Task) => void
  onDelete: () => void
  onUpdate: () => void
}

const priorityColors = {
  LOW: "bg-slate-100 text-slate-700 border border-slate-300",
  MEDIUM: "bg-slate-200 text-slate-800 border border-slate-400",
  HIGH: "bg-slate-300 text-slate-900 border border-slate-500",
  URGENT: "bg-slate-600 text-white border border-slate-600",
}

const statusIcons = {
  TODO: Circle,
  IN_PROGRESS: Clock,
  COMPLETED: CheckCircle2,
  CANCELLED: XCircle,
}

export function TaskList({ tasks, onEdit, onDelete, onUpdate }: TaskListProps) {
  const { toast } = useToast()
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [taskToDelete, setTaskToDelete] = useState<{ id: string; title: string } | null>(null)
  
  // Get current date at component mount to avoid hydration mismatch
  const today = useMemo(() => {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    return date.getTime()
  }, [])

  const handleDeleteClick = (taskId: string, taskTitle: string) => {
    setTaskToDelete({ id: taskId, title: taskTitle })
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!taskToDelete) return

    try {
      const response = await fetch(`/api/tasks/${taskToDelete.id}`, {
        method: "DELETE",
      })

      if (!response.ok) throw new Error("Failed to delete task")

      toast({
        title: "Success",
        description: "Task deleted successfully",
      })

      onDelete()
      setTaskToDelete(null)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete task",
        variant: "destructive",
      })
    }
  }

  const handleStatusChange = async (taskId: string, newStatus: Task["status"]) => {
    try {
      const task = tasks.find((t) => t.id === taskId)
      if (!task) return

      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...task,
          status: newStatus,
        }),
      })

      if (!response.ok) throw new Error("Failed to update task")

      toast({
        title: "Success",
        description: "Task status updated",
      })

      onUpdate()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update task",
        variant: "destructive",
      })
    }
  }

  if (tasks.length === 0) {
    return (
      <Card className="border border-slate-200 shadow-md bg-white">
        <CardContent className="p-16 text-center">
          <div className="mx-auto w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-6">
            <svg className="w-12 h-12 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <p className="text-xl font-semibold text-slate-900 mb-2">No tasks found</p>
          <p className="text-sm text-slate-600">
            Create your first task to get started on your productivity journey!
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {tasks.map((task, index) => {
        const StatusIcon = statusIcons[task.status]
        const dueDate = task.dueDate ? new Date(task.dueDate) : null
        const dueDateTimestamp = dueDate ? (() => {
          const d = new Date(dueDate)
          d.setHours(0, 0, 0, 0)
          return d.getTime()
        })() : null
        const isOverdue = dueDateTimestamp !== null && dueDateTimestamp < today && task.status !== "COMPLETED"

        return (
          <Card
            key={task.id}
            className={`group border border-slate-200 shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5 animate-fade-in bg-white ${
              task.aiSuggested ? "ring-2 ring-slate-300 ring-offset-1" : ""
            } ${isOverdue ? "ring-2 ring-red-300 ring-offset-1" : ""}`}
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-lg font-semibold flex items-start gap-2 mb-2">
                    <StatusIcon
                      className={`h-5 w-5 mt-0.5 flex-shrink-0 ${
                        task.status === "COMPLETED" 
                          ? "text-slate-600" 
                          : task.status === "IN_PROGRESS"
                          ? "text-slate-700"
                          : "text-slate-400"
                      }`}
                    />
                    <span className="line-clamp-2">{task.title}</span>
                  </CardTitle>
                  {task.aiSuggested && (
                    <Badge variant="outline" className="mt-2 text-xs bg-slate-50 text-slate-700 border-slate-300">
                      ✨ AI Suggested
                    </Badge>
                  )}
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onEdit(task)}
                    className="h-8 w-8 hover:bg-slate-100 hover:text-slate-900"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteClick(task.id, task.title)}
                    className="h-8 w-8 text-slate-600 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              {task.description && (
                <CardDescription className="line-clamp-2 text-sm text-slate-600 leading-relaxed">
                  {task.description}
                </CardDescription>
              )}

              <div className="flex flex-wrap gap-2">
                <Badge className={`${priorityColors[task.priority]} font-medium px-2.5 py-0.5`}>
                  {task.priority}
                </Badge>
                {task.category && (
                  <Badge variant="outline" className="px-2.5 py-0.5 border-slate-300 text-slate-700">
                    {task.category}
                  </Badge>
                )}
                {task.tags.map((tag, idx) => (
                  <Badge key={idx} variant="secondary" className="text-xs px-2 py-0.5 bg-slate-100 text-slate-700">
                    {tag}
                  </Badge>
                ))}
              </div>

              {task.dueDate && (
                <div className={`flex items-center gap-2 text-sm p-2 rounded-lg ${
                  isOverdue ? "bg-red-50 text-red-700 font-semibold border border-red-200" : "bg-slate-50 text-slate-600 border border-slate-200"
                }`}>
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span suppressHydrationWarning>Due: {format(new Date(task.dueDate), "MMM dd, yyyy")}</span>
                </div>
              )}

              <div className="flex gap-2 pt-2 border-t border-slate-300">
                {task.status !== "COMPLETED" && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleStatusChange(task.id, "COMPLETED")}
                    className="flex-1 hover:bg-slate-100 hover:text-slate-700 hover:border-slate-400 transition-colors border-slate-300 text-slate-700"
                  >
                    <CheckCircle2 className="h-4 w-4 mr-1" />
                    Complete
                  </Button>
                )}
                {task.status === "TODO" && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleStatusChange(task.id, "IN_PROGRESS")}
                    className="flex-1 hover:bg-slate-100 hover:text-slate-700 hover:border-slate-400 transition-colors border-slate-300 text-slate-700"
                  >
                    <Clock className="h-4 w-4 mr-1" />
                    Start
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )
      })}
      
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDeleteConfirm}
        itemName={taskToDelete?.title}
      />
    </div>
  )
}

