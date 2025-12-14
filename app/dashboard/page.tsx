import { redirect } from "next/navigation"
import { getServerSession } from "@/lib/auth"
import { DashboardClient } from "@/components/dashboard-client"

export default async function DashboardPage() {
  const session = await getServerSession()

  if (!session) {
    redirect("/login")
  }

  return <DashboardClient user={session} />
}

