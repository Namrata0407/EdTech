import { NextRequest, NextResponse } from "next/server"
import { getSessionFromRequest } from "@/lib/auth"
import { prisma } from "@/lib/db"
import OpenAI from "openai"

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request)

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "AI features are not configured" },
        { status: 503 }
      )
    }

    const body = await request.json()
    const { description, existingTasks } = body

    if (!description || typeof description !== "string") {
      return NextResponse.json(
        { error: "Description is required" },
        { status: 400 }
      )
    }

    // Get user's recent tasks for context
    const userTasks = existingTasks || await prisma.task.findMany({
      where: { userId: session.userId },
      take: 10,
      orderBy: { createdAt: "desc" },
      select: {
        title: true,
        category: true,
        priority: true,
        tags: true,
      },
    })

    type TaskContext = {
      title: string
      category: string | null
      priority: string
      tags: string[]
    }

    const tasksContext = (userTasks as TaskContext[])
      .map((t: TaskContext) => `- ${t.title} (${t.category || "No category"}, ${t.priority} priority)`)
      .join("\n")

    const prompt = `Based on the following task description and the user's existing tasks, suggest:
1. A suitable title (concise, action-oriented)
2. A category that fits with their existing tasks
3. A priority level (LOW, MEDIUM, HIGH, URGENT)
4. Relevant tags (2-4 tags)

Task description: "${description}"

User's recent tasks:
${tasksContext || "No previous tasks"}

Respond in JSON format:
{
  "title": "suggested title",
  "category": "suggested category",
  "priority": "LOW|MEDIUM|HIGH|URGENT",
  "tags": ["tag1", "tag2", "tag3"]
}`

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content:
            "You are a helpful task management assistant. Provide suggestions in valid JSON format only.",
        },
        { role: "user", content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 200,
    })

    const responseText = completion.choices[0]?.message?.content || "{}"
    const suggestions = JSON.parse(responseText)

    return NextResponse.json({
      suggestions: {
        title: suggestions.title || description.substring(0, 50),
        category: suggestions.category || null,
        priority: suggestions.priority || "MEDIUM",
        tags: suggestions.tags || [],
      },
    })
  } catch (error: any) {
    console.error("AI suggestion error:", error)
    
    // If AI fails, return basic suggestions
    const body = await request.json()
    const description = body.description || ""
    
    return NextResponse.json({
      suggestions: {
        title: description.substring(0, 50) || "New Task",
        category: null,
        priority: "MEDIUM",
        tags: [],
      },
    })
  }
}

