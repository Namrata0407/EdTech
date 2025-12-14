"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { taskSchema, type TaskInput } from "@/lib/validations"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"
import { Sparkles } from "lucide-react"

interface Task {
  id: string
  title: string
  description: string | null
  status: "TODO" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED"
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT"
  dueDate: string | null
  category: string | null
  tags: string[]
}

interface TaskDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  task?: Task | null
  onTaskCreated: () => void
  onTaskUpdated: () => void
}

export function TaskDialog({
  open,
  onOpenChange,
  task,
  onTaskCreated,
  onTaskUpdated,
}: TaskDialogProps) {
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [isAILoading, setIsAILoading] = useState(false)
  const [description, setDescription] = useState("")

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<TaskInput>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: "",
      description: "",
      status: "TODO",
      priority: "MEDIUM",
      category: "",
      tags: [],
    },
  })

  useEffect(() => {
    if (task) {
      setValue("title", task.title)
      setValue("description", task.description || "")
      setValue("status", task.status)
      setValue("priority", task.priority)
      setValue("category", task.category || "")
      setValue("tags", task.tags || [])
      setValue("dueDate", task.dueDate ? new Date(task.dueDate).toISOString().split("T")[0] : "")
      setDescription(task.description || "")
    } else {
      reset()
      setDescription("")
    }
  }, [task, setValue, reset])

  const handleAISuggest = async () => {
    if (!description.trim()) {
      toast({
        title: "Error",
        description: "Please enter a description first",
        variant: "destructive",
      })
      return
    }

    setIsAILoading(true)
    try {
      const response = await fetch("/api/ai/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      })

      if (!response.ok) {
        throw new Error("Failed to get AI suggestions")
      }

      const data = await response.json()
      const suggestions = data.suggestions

      setValue("title", suggestions.title)
      setValue("category", suggestions.category || "")
      setValue("priority", suggestions.priority)
      setValue("tags", suggestions.tags || [])

      toast({
        title: "AI Suggestions Applied",
        description: "AI has suggested title, category, priority, and tags",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to get AI suggestions. Using defaults.",
        variant: "destructive",
      })
    } finally {
      setIsAILoading(false)
    }
  }

  const onSubmit = async (data: TaskInput) => {
    setIsLoading(true)
    try {
      const url = task ? `/api/tasks/${task.id}` : "/api/tasks"
      const method = task ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        throw new Error(task ? "Failed to update task" : "Failed to create task")
      }

      toast({
        title: "Success",
        description: task ? "Task updated successfully" : "Task created successfully",
      })

      if (task) {
        onTaskUpdated()
      } else {
        onTaskCreated()
      }

      onOpenChange(false)
      reset()
      setDescription("")
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto border border-slate-300 shadow-2xl bg-white">
        <DialogHeader className="pb-4 border-b border-slate-300">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-slate-600 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <div>
              <DialogTitle className="text-2xl font-bold text-slate-800">
                {task ? "Edit Task" : "Create New Task"}
              </DialogTitle>
              <DialogDescription className="text-base mt-1 text-slate-600">
                {task
                  ? "Update the task details below"
                  : "Fill in the details to create a new task. Use AI suggestions for smart recommendations!"}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="description">Description (for AI suggestions)</Label>
            <div className="flex gap-2">
              <Textarea
                id="description"
                placeholder="Describe what you need to do..."
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value)
                  setValue("description", e.target.value)
                }}
                rows={3}
              />
              {!task && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleAISuggest}
                  disabled={isAILoading || !description.trim()}
                  className="shrink-0 bg-slate-50 border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold shadow-sm hover:shadow-md transition-all"
                >
                  <Sparkles className={`h-4 w-4 mr-2 ${isAILoading ? "animate-spin" : ""}`} />
                  {isAILoading ? "Thinking..." : "AI Suggest"}
                </Button>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              {...register("title")}
              placeholder="Task title"
            />
            {errors.title && (
              <p className="text-sm text-destructive">{errors.title.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={watch("status") || "TODO"}
                onValueChange={(value) => setValue("status", value as any)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TODO">To Do</SelectItem>
                  <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Select
                value={watch("priority") || "MEDIUM"}
                onValueChange={(value) => setValue("priority", value as any)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="LOW">Low</SelectItem>
                  <SelectItem value="MEDIUM">Medium</SelectItem>
                  <SelectItem value="HIGH">High</SelectItem>
                  <SelectItem value="URGENT">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Input
                id="category"
                {...register("category")}
                placeholder="e.g., Work, Personal"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="dueDate">Due Date</Label>
              <Input
                id="dueDate"
                type="date"
                {...register("dueDate")}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tags">Tags (comma-separated)</Label>
            <Input
              id="tags"
              placeholder="tag1, tag2, tag3"
              onChange={(e) => {
                const tags = e.target.value
                  .split(",")
                  .map((tag) => tag.trim())
                  .filter(Boolean)
                setValue("tags", tags)
              }}
              defaultValue={watch("tags")?.join(", ") || ""}
            />
          </div>

          <DialogFooter className="pt-4 border-t border-slate-300 gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false)
                reset()
                setDescription("")
              }}
              className="px-6 border-slate-300 hover:bg-slate-100 text-slate-700"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isLoading}
              className="px-6 bg-slate-600 hover:bg-slate-700 text-white shadow-md hover:shadow-lg transition-all font-semibold"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  {task ? "Updating..." : "Creating..."}
                </span>
              ) : (
                task ? "Update Task" : "Create Task"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

