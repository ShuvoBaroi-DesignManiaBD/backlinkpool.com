"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Loader2, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/components/auth-provider"
// Removed DashboardNav import

// Mock data for writer assignment details
const mockAssignmentDetails = {
  "ASG-001": {
    id: "ASG-001",
    clientName: "Sarah's SEO Agency",
    publisherName: "Tech Insights Blog",
    status: "In Progress",
    deadline: "2023-05-20",
    payment: 20,
    topic: "The Future of AI in Digital Marketing",
    targetKeyword: "AI in digital marketing",
    requirements:
      "Write a comprehensive article about how AI is transforming digital marketing. Include sections on personalization, automation, and predictive analytics. The article should be informative and engaging for marketers looking to leverage AI in their strategies.",
    wordCount: "1000-1500 words",
    content: "",
  },
  "ASG-002": {
    id: "ASG-002",
    clientName: "Digital Marketing Pro",
    publisherName: "Health & Wellness Today",
    status: "Submitted",
    deadline: "2023-05-18",
    payment: 20,
    topic: "10 Ways to Improve Your Health with Technology",
    targetKeyword: "health technology",
    requirements:
      "Create a listicle article highlighting 10 ways technology can improve health and wellness. Focus on accessible technologies like smartphone apps, wearables, and smart home devices. Include real examples and benefits for each technology.",
    wordCount: "1200-1500 words",
    content:
      "# 10 Ways to Improve Your Health with Technology\n\nIn today's digital age, technology has become an integral part of our health and wellness journeys. From tracking our steps to monitoring our sleep patterns, technological innovations are empowering us to take control of our well-being like never before. This article explores ten effective ways to leverage technology for better health outcomes.\n\n## 1. Wearable Fitness Trackers\n\nWearable devices like Fitbit, Apple Watch, and Garmin have revolutionized how we monitor physical activity. These devices track steps, heart rate, calories burned, and even sleep quality, providing valuable insights into your daily habits and encouraging more movement throughout the day.\n\n## 2. Nutrition Tracking Apps\n\nApplications like MyFitnessPal and Cronometer make it easier to monitor your nutritional intake. By scanning barcodes or searching their extensive food databases, you can track calories, macronutrients, and micronutrients, helping you make more informed dietary choices.\n\n## 3. Meditation and Mindfulness Apps\n\nMental health is a crucial component of overall wellness. Apps like Headspace, Calm, and Insight Timer offer guided meditations, breathing exercises, and sleep stories to reduce stress and improve mental clarity.\n\n## 4. Smart Water Bottles\n\nStaying hydrated is essential for optimal health. Smart water bottles like HidrateSpark track your water intake and glow to remind you when it's time to drink more water, ensuring you meet your daily hydration goals.\n\n## 5. Telehealth Services\n\nVirtual healthcare platforms have made medical consultations more accessible than ever. Services like Teladoc and Amwell connect you with healthcare professionals from the comfort of your home, saving time and reducing exposure to other illnesses in waiting rooms.\n\n## 6. Sleep Tracking Technology\n\nDevices like the Oura Ring and apps like Sleep Cycle analyze your sleep patterns, providing insights into sleep quality and duration. These tools can help identify issues affecting your rest and suggest improvements for better sleep hygiene.\n\n## 7. Smart Home Gym Equipment\n\nPeloton, Mirror, and Tonal have transformed home workouts with interactive training sessions and real-time feedback. These smart fitness systems bring professional guidance into your living room, making consistent exercise more convenient and engaging.\n\n## 8. Health Data Integration Platforms\n\nApple Health and Google Fit aggregate data from various health apps and devices, creating a comprehensive overview of your health metrics in one place. This integration allows for better tracking of long-term trends and patterns.\n\n## 9. Prescription Management Apps\n\nApplications like Medisafe and PillPack help manage medications by sending reminders, tracking refills, and organizing dosage information. These tools are particularly valuable for those managing multiple prescriptions or complex treatment plans.\n\n## 10. Air Quality Monitors\n\nDevices like Awair and AirThings monitor indoor air quality, detecting pollutants, humidity, and temperature that might affect your health. These insights allow you to make adjustments to your environment for better respiratory health and overall well-being.\n\n## Conclusion\n\nTechnology offers numerous tools to enhance our health and wellness journeys. By thoughtfully incorporating these innovations into our daily routines, we can gain valuable insights, establish healthier habits, and ultimately improve our quality of life. Remember that technology should complement, not replace, fundamental health practices like regular physical activity, balanced nutrition, and adequate sleep.",
  },
  "ASG-003": {
    id: "ASG-003",
    clientName: "SEO Masters",
    publisherName: "Finance Matters",
    status: "Completed",
    deadline: "2023-05-10",
    payment: 20,
    topic: "Investment Strategies for 2023",
    targetKeyword: "investment strategies 2023",
    requirements:
      "Write an informative article about investment strategies for the current year. Cover different asset classes including stocks, bonds, real estate, and alternative investments. The content should be educational and suitable for intermediate investors.",
    wordCount: "1000-1200 words",
    content:
      "# Investment Strategies for 2023\n\nAs we navigate through 2023, investors face a complex landscape shaped by inflation concerns, interest rate adjustments, and evolving market dynamics. Developing a robust investment strategy has never been more crucial. This article explores effective investment approaches for the current economic environment.\n\n## Understanding the Current Market Environment\n\nBefore diving into specific strategies, it's essential to understand the key factors influencing markets in 2023:\n\n- Inflation pressures and central bank responses\n- Ongoing supply chain recalibrations\n- Technological disruption across industries\n- Shifting consumer behaviors post-pandemic\n- Increased focus on sustainable investing\n\n## Diversification: The Foundation of Resilient Portfolios\n\nDiversification remains the cornerstone of risk management. In 2023, this means looking beyond traditional asset allocations to include:\n\n### Stocks: Sector-Specific Opportunities\n\nWhile broad market indices have shown volatility, certain sectors offer promising growth potential:\n\n- Healthcare and biotechnology companies developing innovative treatments\n- Cybersecurity firms addressing growing digital threats\n- Clean energy companies benefiting from sustainability initiatives\n- Select financial institutions positioned to benefit from higher interest rates\n\n### Bonds: Navigating Rising Rates\n\nWith interest rates higher than in previous years, bond strategies require adjustment:\n\n- Short to intermediate-term bonds to reduce interest rate sensitivity\n- Treasury Inflation-Protected Securities (TIPS) as inflation hedges\n- Floating-rate securities that adjust with interest rate changes\n- Selective high-yield corporate bonds for income-focused investors\n\n### Real Estate: Alternative Approaches\n\nReal estate investments are evolving beyond traditional residential and commercial properties:\n\n- Industrial and logistics facilities supporting e-commerce\n- Data centers powering digital transformation\n- Healthcare-related properties with demographic tailwinds\n- REITs offering liquidity and professional management\n\n### Alternative Investments\n\nAlternative assets can provide additional diversification benefits:\n\n- Commodities as potential inflation hedges\n- Private equity for long-term growth potential\n- Infrastructure investments offering stable income streams\n- Venture capital for exposure to innovation and emerging technologies\n\n## Strategic Approaches for Different Investor Profiles\n\n### Conservative Investors\n\nFor those prioritizing capital preservation:\n\n- Emphasis on high-quality bonds and dividend-paying stocks\n- Increased cash positions for stability and opportunity\n- Defensive sector allocations in consumer staples and utilities\n- Treasury securities for safety and modest income\n\n### Moderate Investors\n\nBalanced approaches for moderate risk tolerance:\n\n- 60/40 portfolio variations with tactical adjustments\n- Quality growth stocks with reasonable valuations\n- Broad international exposure including developed markets\n- Strategic bond allocations across various fixed-income categories\n\n### Growth-Oriented Investors\n\nFor those with longer time horizons and higher risk tolerance:\n\n- Emphasis on innovative companies with sustainable competitive advantages\n- Selective emerging market exposure for growth potential\n- Thematic investing aligned with long-term trends\n- Strategic use of alternatives for enhanced diversification\n\n## The Importance of Regular Rebalancing\n\nRegardless of your investment approach, regular portfolio rebalancing is essential in 2023's dynamic environment. Rebalancing helps maintain your target asset allocation, manage risk, and potentially enhance returns by systematically buying low and selling high.\n\n## Conclusion\n\nSuccessful investing in 2023 requires adaptability, discipline, and a clear understanding of your financial goals and risk tolerance. By thoughtfully diversifying across asset classes, remaining attentive to valuation, and maintaining a long-term perspective, investors can navigate this challenging landscape and position their portfolios for long-term success.",
  },
}

export default function WriterAssignmentDetailPage() {
  const { user } = useAuth()
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [content, setContent] = useState("")

  const assignmentId = params.id as string
  const assignmentDetails = mockAssignmentDetails[assignmentId as keyof typeof mockAssignmentDetails]

  useEffect(() => {
    if (assignmentDetails?.content) {
      setContent(assignmentDetails.content)
    }
  }, [assignmentDetails?.content])

  if (!user || user.role !== "writer") {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>You don't have access to this page. Please login as a writer.</p>
      </div>
    )
  }

  if (!assignmentDetails) {
    return (
      <div className="flex min-h-screen flex-col">
        <div className="container py-10">
          <div className="flex flex-col items-center justify-center py-20">
            <h1 className="text-2xl font-bold">Assignment not found</h1>
            <p className="text-muted-foreground mt-2">
              The assignment you're looking for doesn't exist or you don't have access to it.
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Initialize content state with existing content if available

  const handleSubmit = async () => {
    if (!content.trim()) {
      toast({
        title: "Content Required",
        description: "Please write some content before submitting.",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500))

    toast({
      title: "Content Submitted",
      description: "Your content has been submitted successfully.",
    })

    setIsLoading(false)
    router.push("/writer/assignments")
  }

  return (
    <div className="flex min-h-screen flex-col">
      <div className="py-5">

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Assignment Information</CardTitle>
              <CardDescription>Details about this writing assignment</CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="space-y-4">
                <div className="flex justify-between">
                  <dt className="font-medium">Assignment ID:</dt>
                  <dd>{assignmentDetails.id}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Client:</dt>
                  <dd>{assignmentDetails.clientName}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Publisher:</dt>
                  <dd>{assignmentDetails.publisherName}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Deadline:</dt>
                  <dd>{assignmentDetails.deadline}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Payment:</dt>
                  <dd>€{assignmentDetails.payment}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Status:</dt>
                  <dd>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        assignmentDetails.status === "Completed"
                          ? "bg-green-100 text-green-800"
                          : assignmentDetails.status === "Submitted"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {assignmentDetails.status}
                    </span>
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Target Keyword:</dt>
                  <dd>{assignmentDetails.targetKeyword}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="font-medium">Word Count:</dt>
                  <dd>{assignmentDetails.wordCount}</dd>
                </div>
              </dl>

              <div className="mt-6">
                <h3 className="font-medium mb-2">Requirements:</h3>
                <div className="rounded-md bg-muted p-4">
                  <p>{assignmentDetails.requirements}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Content Editor</CardTitle>
              <CardDescription>
                {assignmentDetails.status === "Completed"
                  ? "Completed content"
                  : assignmentDetails.status === "Submitted"
                    ? "Submitted content (awaiting review)"
                    : "Write your content here"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Write your content here... Use Markdown formatting for headings, lists, etc."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={20}
                className="font-mono"
                disabled={assignmentDetails.status !== "In Progress"}
              />
            </CardContent>
            {assignmentDetails.status === "In Progress" && (
              <CardFooter>
                <Button className="ml-auto" onClick={handleSubmit} disabled={isLoading}>
                  {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                  {isLoading ? "Submitting..." : "Submit Content"}
                </Button>
              </CardFooter>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}

