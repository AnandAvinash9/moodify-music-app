"use client"

import * as React from "react"
import { Bar, BarChart, CartesianGrid, XAxis, Pie, PieChart, Cell, Legend, Tooltip as RechartsTooltip } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import type { Song } from "@/lib/music-data"

interface MoodAnalysisProps {
  songs: Song[];
}

const chartConfig = {
  count: {
    label: "Songs",
  },
  pop: { label: "Pop", color: "hsl(var(--chart-1))" },
  ambient: { label: "Ambient", color: "hsl(var(--chart-2))" },
  "lo-fi": { label: "Lo-fi", color: "hsl(var(--chart-3))" },
  rock: { label: "Rock", color: "hsl(var(--chart-4))" },
  classical: { label: "Classical", color: "hsl(var(--chart-5))" },
  electronic: { label: "Electronic", color: "hsl(var(--chart-1))" },
  indie: { label: "Indie", color: "hsl(var(--chart-2))" },
  acoustic: { label: "Acoustic", color: "hsl(var(--chart-3))" },
  funk: { label: "Funk", color: "hsl(var(--chart-4))" },
  experimental: { label: "Experimental", color: "hsl(var(--chart-5))" },
  jazz: { label: "Jazz", color: "hsl(var(--chart-1))" },
  "new age": { label: "New Age", color: "hsl(var(--chart-2))" },
  soundtrack: { label: "Soundtrack", color: "hsl(var(--chart-3))" },
  "hip-hop": { label: "Hip-Hop", color: "hsl(var(--chart-4))" },
  metal: { label: "Metal", color: "hsl(var(--chart-5))" },
  synthwave: { label: "Synthwave", color: "hsl(var(--chart-1))" },
}

export function MoodAnalysis({ songs }: MoodAnalysisProps) {
  const moodData = React.useMemo(() => {
    const moods = songs.reduce((acc, song) => {
      acc[song.mood] = (acc[song.mood] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    return Object.entries(moods).map(([mood, count]) => ({ mood, count }));
  }, [songs]);

  const genreData = React.useMemo(() => {
    const genres = songs.reduce((acc, song) => {
      const normalizedGenre = song.genre.toLowerCase();
      acc[normalizedGenre] = (acc[normalizedGenre] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    return Object.entries(genres).map(([name, value]) => ({ name, value }));
  }, [songs]);
  
  const COLORS = Object.values(chartConfig).map(c => c.color).filter(Boolean) as string[];

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Mood Distribution</CardTitle>
          <CardDescription>A look at the moods in your recommended playlist.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
            <BarChart accessibilityLayer data={moodData}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="mood"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
                tickFormatter={(value) => value.slice(0, 3)}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="line" />}
              />
              <Bar dataKey="count" radius={4}>
                {moodData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Genre Distribution</CardTitle>
          <CardDescription>The mix of genres in your playlist.</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center">
            <ChartContainer config={chartConfig} className="min-h-[200px] w-full max-w-[250px]">
                <PieChart>
                <RechartsTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                <Pie
                    data={genreData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    innerRadius={50}
                    paddingAngle={2}
                >
                    {genreData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                </Pie>
                 <Legend
                    content={({ payload }) => {
                        return (
                        <ul className="flex flex-wrap gap-x-4 gap-y-2 justify-center mt-4 text-sm">
                            {payload?.map((entry, index) => (
                            <li key={`item-${index}`} className="flex items-center gap-2">
                                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
                                <span className="capitalize text-muted-foreground">{entry.value}</span>
                            </li>
                            ))}
                        </ul>
                        )
                    }}
                    />
                </PieChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  )
}
