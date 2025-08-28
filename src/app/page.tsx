"use client";

import { useActionState } from "react";
import { Camera, Clapperboard, FileImage, Loader2, Music, Wand2 } from "lucide-react";

import { getMusicRecommendations, type ActionState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { SongCard } from "@/components/song-card";
import { RecommendationSkeleton } from "@/components/loading-skeletons";
import { MoodifyLogo } from "@/components/icons";

const initialState: ActionState = {
  songs: undefined,
  error: undefined,
  genre: undefined,
  mood: undefined,
};

function SubmitButton() {
  return (
    <Button type="submit" size="lg" className="w-full md:w-auto">
      <Wand2 className="mr-2 h-5 w-5" />
      Generate Playlist
    </Button>
  );
}

export default function Home() {
  const [state, formAction, isPending] = useActionState(
    getMusicRecommendations,
    initialState
  );

  return (
    <div className="flex min-h-screen w-full flex-col items-center bg-background text-foreground">
      <header className="w-full max-w-5xl px-4 py-8 md:py-12">
        <div className="flex items-center gap-4">
          <MoodifyLogo className="h-12 w-12 text-primary" />
          <div>
            <h1 className="text-4xl font-headline font-bold tracking-tight text-primary">
              Moodify
            </h1>
            <p className="text-muted-foreground">
              Your personal AI-powered music curator.
            </p>
          </div>
        </div>
      </header>

      <main className="w-full max-w-5xl flex-1 px-4 pb-12">
        <div className="flex flex-col gap-8">
          <Card className="overflow-hidden shadow-lg">
            <CardContent className="p-6">
              <Tabs defaultValue="text">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="text">
                    <Music className="mr-2 h-4 w-4" />
                    Text
                  </TabsTrigger>
                  <TabsTrigger value="camera" disabled>
                    <Camera className="mr-2 h-4 w-4" />
                    Camera
                  </TabsTrigger>
                  <TabsTrigger value="image" disabled>
                    <FileImage className="mr-2 h-4 w-4" />
                    Image
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="text" className="mt-6">
                  <form action={formAction} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-2">
                       <label htmlFor="mood-text" className="text-sm font-medium">How are you feeling right now?</label>
                      <Textarea
                        id="mood-text"
                        name="text"
                        placeholder="e.g., 'I had a really long day and just want to relax' or 'I'm so excited about my trip this weekend!'"
                        className="min-h-[120px] resize-none"
                        required
                        minLength={10}
                        disabled={isPending}
                      />
                    </div>
                    <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
                      <p className="text-sm text-destructive min-h-[20px] text-center md:text-left">
                         {state.error}
                      </p>
                      <div className="w-full md:w-auto">
                        {isPending ? (
                           <Button size="lg" disabled className="w-full md:w-auto">
                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                            Generating...
                          </Button>
                        ) : (
                          <SubmitButton />
                        )}
                      </div>
                    </div>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <section>
            <div className="transition-opacity duration-500">
              {isPending ? (
                <RecommendationSkeleton />
              ) : state.songs ? (
                <div className="flex flex-col gap-4">
                  <div>
                    <h2 className="text-2xl font-headline font-bold">Your AI-curated playlist</h2>
                    <p className="text-muted-foreground">
                      Based on your mood, we think you&apos;ll like this selection of{" "}
                      <span className="font-semibold text-primary">{state.genre}</span>{" "}
                      and <span className="font-semibold text-accent">{state.mood}</span> music.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                    {state.songs.map((song) => (
                      <SongCard key={song.id} song={song} />
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-card/50 py-20 text-center">
                  <Clapperboard className="h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-4 text-lg font-semibold">Your Recommendations Appear Here</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Tell us how you feel, and we&apos;ll create a playlist for you.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
