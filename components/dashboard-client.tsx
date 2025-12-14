"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { TaskDialog } from "@/components/task-dialog"
import { TaskList } from "@/components/task-list"
import { TaskFilters } from "@/components/task-filters"
import { LogOut, Plus, Search } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"

interface User {
  userId: string
  email: string
  name: string
}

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

export function DashboardClient({ user }: { user: User }) {
  const router = useRouter()
  const { toast } = useToast()
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [filters, setFilters] = useState({
    status: "ALL",
    priority: "ALL",
    category: "ALL",
  })

  const fetchTasks = useCallback(async () => {
    try {
      const params = new URLSearchParams()
      if (filters.status !== "ALL") params.append("status", filters.status)
      if (filters.priority !== "ALL") params.append("priority", filters.priority)
      if (filters.category !== "ALL") params.append("category", filters.category)
      if (searchQuery) params.append("search", searchQuery)

      const response = await fetch(`/api/tasks?${params.toString()}`)
      if (!response.ok) throw new Error("Failed to fetch tasks")

      const data = await response.json()
      setTasks(data.tasks || [])
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load tasks",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }, [filters, searchQuery, toast])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" })
      router.push("/login")
      router.refresh()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to logout",
        variant: "destructive",
      })
    }
  }

  const handleTaskCreated = () => {
    fetchTasks()
    setIsDialogOpen(false)
    setEditingTask(null)
  }

  const handleTaskUpdated = () => {
    fetchTasks()
    setIsDialogOpen(false)
    setEditingTask(null)
  }

  const handleTaskDeleted = () => {
    fetchTasks()
  }

  const handleEdit = (task: Task) => {
    setEditingTask(task)
    setIsDialogOpen(true)
  }

  const handleNewTask = () => {
    setEditingTask(null)
    setIsDialogOpen(true)
  }

  const stats = {
    total: tasks.length,
    todo: tasks.filter((t) => t.status === "TODO").length,
    inProgress: tasks.filter((t) => t.status === "IN_PROGRESS").length,
    completed: tasks.filter((t) => t.status === "COMPLETED").length,
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-100 to-slate-200 text-slate-800 shadow-sm border-b border-slate-300">
        <div className="container mx-auto px-4 md:px-6 lg:px-8 py-3">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="animate-fade-in">
              <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Task Manager</h1>
              <p className="text-slate-600 text-xs md:text-sm">Welcome back, {user.name}</p>
            </div>
            <div className="flex gap-2 animate-slide-up">
              <Button 
                onClick={handleNewTask} 
                className="gap-2 bg-slate-700 text-white hover:bg-slate-600 shadow-md hover:shadow-lg transition-all duration-200 font-semibold h-9 text-sm"
              >
                <Plus className="h-4 w-4" />
                New Task
              </Button>
              <Button 
                variant="outline" 
                onClick={handleLogout} 
                className="gap-2 bg-white text-slate-700 border-slate-400 hover:bg-slate-50 h-9 text-sm"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto p-4 md:p-6 lg:p-8">
        {/* Stats */}
        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 animate-fade-in">
          <Card className="border border-slate-200 shadow-md hover:shadow-lg transition-all duration-300 bg-white">
            <CardHeader className="pb-3">
              <CardDescription className="text-slate-600">Total Tasks</CardDescription>
              <CardTitle className="text-4xl font-bold text-slate-900">{stats.total}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="border border-slate-200 shadow-md hover:shadow-lg transition-all duration-300 bg-white">
            <CardHeader className="pb-3">
              <CardDescription className="text-slate-600">To Do</CardDescription>
              <CardTitle className="text-4xl font-bold text-slate-900">{stats.todo}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="border border-slate-200 shadow-md hover:shadow-lg transition-all duration-300 bg-white">
            <CardHeader className="pb-3">
              <CardDescription className="text-slate-600">In Progress</CardDescription>
              <CardTitle className="text-4xl font-bold text-slate-900">{stats.inProgress}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="border border-slate-200 shadow-md hover:shadow-lg transition-all duration-300 bg-white">
            <CardHeader className="pb-3">
              <CardDescription className="text-slate-600">Completed</CardDescription>
              <CardTitle className="text-4xl font-bold text-slate-900">{stats.completed}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Filters and Search */}
        <div className="mb-6 space-y-4 animate-slide-up">
          <Card className="border border-slate-200 shadow-md bg-white">
            <CardContent className="p-4">
              <div className="flex flex-col gap-4 md:flex-row">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <Input
                    placeholder="Search tasks by title or description..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-11 h-12 text-base border-slate-300 focus:border-slate-600 focus:ring-slate-500 transition-colors bg-white"
                  />
                </div>
                <TaskFilters filters={filters} onFiltersChange={setFilters} tasks={tasks} />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Task List */}
        {isLoading ? (
          <Card className="border border-slate-200 shadow-md bg-white">
            <CardContent className="p-12">
              <div className="flex flex-col items-center justify-center">
                <svg className="animate-spin h-8 w-8 text-slate-900 mb-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <p className="text-center text-slate-600 font-medium">Loading tasks...</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="animate-fade-in">
            <TaskList
              tasks={tasks}
              onEdit={handleEdit}
              onDelete={handleTaskDeleted}
              onUpdate={handleTaskUpdated}
            />
          </div>
        )}

        {/* Task Dialog */}
        <TaskDialog
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          task={editingTask}
          onTaskCreated={handleTaskCreated}
          onTaskUpdated={handleTaskUpdated}
        />
      </div>
    </div>
  )
}

