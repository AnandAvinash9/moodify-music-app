"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Camera, Clapperboard, FileImage, Loader2, Music, Wand2, RefreshCw, Upload, AlertCircle, BarChart, Smile, Sun, Moon } from "lucide-react";

import { getMusicRecommendations, getMusicRecommendationsFromImage, type ActionState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { SongCard } from "@/components/song-card";
import { RecommendationSkeleton } from "@/components/loading-skeletons";
import { MoodifyLogo } from "@/components/icons";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { MoodAnalysis } from "@/components/mood-analysis";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ThemeToggle } from "@/components/theme-toggle";

const initialState: ActionState = {
  songs: undefined,
  error: undefined,
  genre: undefined,
  mood: undefined,
  emotion: undefined,
};

const moodEmojis: { [key: string]: string } = {
    upbeat: "😄",
    happy: "😊",
    energetic: "⚡️",
    chill: "😌",
    calm: "🧘",
    sad: "😢",
    peaceful: "🕊️",
    neutral: "😐",
    angry: "😠",
    surprised: "😮",
    positive: "👍",
    negative: "👎",
};

function SubmitButton({ isPending }: { isPending: boolean }) {
    const Icon = isPending ? Loader2 : Wand2;
    const text = isPending ? "Generating..." : "Generate Playlist";
    return (
      <Button type="submit" size="lg" className="w-full md:w-auto" disabled={isPending}>
        <Icon className={`mr-2 h-5 w-5 ${isPending ? 'animate-spin' : ''}`} />
        {text}
      </Button>
    );
  }

function EmotionStatusBar({ emotion }: { emotion: string }) {
    const emoji = moodEmojis[emotion.toLowerCase()] || "🤔";
    return (
      <div className="flex items-center justify-center gap-4 rounded-lg border bg-card p-4 shadow-sm">
        <div className="text-3xl">{emoji}</div>
        <div>
          <p className="text-sm text-muted-foreground">Detected Emotion</p>
          <p className="text-lg font-bold capitalize">{emotion}</p>
        </div>
      </div>
    );
  }

export default function Home() {
  const [textState, textFormAction, isTextPending] = useActionState(getMusicRecommendations, initialState);
  const [imageState, imageFormAction, isImagePending] = useActionState(getMusicRecommendationsFromImage, initialState);
  
  const isPending = isTextPending || isImagePending;
  const state = textState.songs || textState.error ? textState : imageState;

  const [activeTab, setActiveTab] = useState("text");
  const [showAnalysis, setShowAnalysis] = useState(false);

  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const imageUploadFormRef = useRef<HTMLFormElement>(null);
  const cameraCaptureFormRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageUploadDataUriRef = useRef<HTMLInputElement>(null);
  const cameraCaptureDataUriRef = useRef<HTMLInputElement>(null);
  
  useEffect(() => {
    if (activeTab === "camera" && hasCameraPermission === null && !capturedImage) {
      getCameraPermission();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, capturedImage]);
  
  useEffect(() => {
    if (!state.songs) {
      setShowAnalysis(false);
    }
    // Only clear image previews if we get a result from the text input
    if (textState.songs || textState.error) {
        setCapturedImage(null);
        setImagePreview(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.songs]);

  const stopCameraStream = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  const getCameraPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      setHasCameraPermission(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error("Error accessing camera:", error);
      setHasCameraPermission(false);
      toast({
        variant: "destructive",
        title: "Camera Access Denied",
        description: "Please enable camera permissions in your browser settings to use this feature.",
      });
    }
  };

  const handleCapture = () => {
    if (videoRef.current && cameraCaptureFormRef.current && cameraCaptureDataUriRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const context = canvas.getContext("2d");
      if (context) {
        context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUri = canvas.toDataURL("image/jpeg");
        
        setCapturedImage(dataUri);
        stopCameraStream();

        cameraCaptureDataUriRef.current.value = dataUri;
        cameraCaptureFormRef.current.requestSubmit();
      }
    }
  };
  
  const handleRetake = () => {
    setCapturedImage(null);
    setHasCameraPermission(null);
    if (cameraCaptureFormRef.current && cameraCaptureDataUriRef.current) {
        cameraCaptureFormRef.current.reset();
        cameraCaptureDataUriRef.current.value = "";
        cameraCaptureFormRef.current.requestSubmit();
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && imageUploadFormRef.current && imageUploadDataUriRef.current) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUri = reader.result as string;
        setImagePreview(dataUri);
        imageUploadDataUriRef.current.value = dataUri;
        imageUploadFormRef.current?.requestSubmit();
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-center bg-background text-foreground">
      <header className="w-full max-w-5xl px-4 py-8 md:py-12">
        <div className="flex items-center justify-between gap-4">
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
            <ThemeToggle />
        </div>
      </header>

      <main className="w-full max-w-5xl flex-1 px-4 pb-12">
        <div className="flex flex-col gap-8">
          <Card className="overflow-hidden shadow-lg">
            <CardContent className="p-6">
              <Tabs defaultValue="text" onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="text">
                    <Music className="mr-2 h-4 w-4" />
                    Text
                  </TabsTrigger>
                  <TabsTrigger value="camera">
                    <Camera className="mr-2 h-4 w-4" />
                    Camera
                  </TabsTrigger>
                  <TabsTrigger value="image">
                    <FileImage className="mr-2 h-4 w-4" />
                    Image
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="text" className="mt-6">
                  <form action={textFormAction} className="flex flex-col gap-6">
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
                     <div className="flex flex-col gap-2">
                        <Label className="text-sm font-medium">What time of day is it?</Label>
                        <RadioGroup name="timeOfDay" defaultValue="day" className="flex gap-4">
                            <Label htmlFor="day" className="flex cursor-pointer items-center gap-2 rounded-md border p-3 has-[:checked]:border-primary has-[:checked]:bg-primary/10">
                                <RadioGroupItem value="day" id="day" />
                                <Sun className="h-5 w-5" />
                                <span>Day</span>
                            </Label>
                            <Label htmlFor="night" className="flex cursor-pointer items-center gap-2 rounded-md border p-3 has-[:checked]:border-primary has-[:checked]:bg-primary/10">
                                <RadioGroupItem value="night" id="night" />
                                <Moon className="h-5 w-5" />
                                <span>Night</span>
                            </Label>
                        </RadioGroup>
                    </div>
                    <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
                      <p className="text-sm text-destructive min-h-[20px] text-center md:text-left">
                         {textState.error}
                      </p>
                      <div className="w-full md:w-auto">
                        <SubmitButton isPending={isTextPending} />
                      </div>
                    </div>
                  </form>
                </TabsContent>

                <TabsContent value="camera" className="mt-6">
                    <div className="flex flex-col items-center gap-4">
                        <div className="relative w-full max-w-md aspect-video bg-muted rounded-md overflow-hidden">
                            {capturedImage ? (
                                <Image src={capturedImage} alt="Captured mood" fill objectFit="cover" />
                            ) : (
                                <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                            )}
                            {hasCameraPermission === false && !capturedImage && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50">
                                    <AlertCircle className="h-12 w-12 text-destructive" />
                                    <p className="mt-2 text-center text-white">Camera access is required.</p>
                                    <Button onClick={getCameraPermission} variant="secondary" className="mt-4">
                                        <RefreshCw className="mr-2 h-4 w-4" />
                                        Try Again
                                    </Button>
                                </div>
                            )}
                        </div>
                        <p className="text-sm text-destructive min-h-[20px] text-center md:text-left">
                            {imageState.error}
                        </p>
                        <div className="flex gap-4">
                        {capturedImage && isImagePending ? (
                             <Button size="lg" disabled>
                                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                Analyzing...
                            </Button>
                        ) : capturedImage ? null : (
                            <Button size="lg" onClick={handleCapture} disabled={isImagePending || !hasCameraPermission}>
                                <Camera className="mr-2 h-5 w-5" />
                                Capture Mood
                            </Button>
                        )}
                        {(state.songs || imageState.error) && !isImagePending && (
                            <Button size="lg" variant="outline" onClick={handleRetake}>
                                <RefreshCw className="mr-2 h-5 w-5" />
                                Retake
                            </Button>
                        )}
                        </div>
                    </div>
                     <form ref={cameraCaptureFormRef} action={imageFormAction} className="hidden">
                        <input type="hidden" name="imageDataUri" ref={cameraCaptureDataUriRef} />
                    </form>
                </TabsContent>

                <TabsContent value="image" className="mt-6">
                    <form ref={imageUploadFormRef} action={imageFormAction} className="flex flex-col items-center gap-4">
                    <input type="file" name="imageFile" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                    <input type="hidden" name="imageDataUri" ref={imageUploadDataUriRef} />
                    <div 
                        className="w-full max-w-md aspect-video bg-muted rounded-md flex items-center justify-center cursor-pointer border-2 border-dashed"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        {imagePreview ? (
                            <Image src={imagePreview} alt="Image preview" width={400} height={225} className="object-cover w-full h-full rounded-md" />
                        ) : (
                            <div className="text-center text-muted-foreground">
                                <Upload className="mx-auto h-12 w-12" />
                                <p className="mt-2">Click to upload an image</p>
                                <p className="text-xs">Show us your face to get a playlist</p>
                            </div>
                        )}
                    </div>
                    <p className="text-sm text-destructive min-h-[20px] text-center md:text-left">
                        {imageState.error}
                    </p>
                    {isImagePending && imagePreview && (
                        <div className="w-full md:w-auto">
                            <Button size="lg" className="w-full md:w-auto" disabled>
                                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                Analyzing...
                            </Button>
                        </div>
                    )}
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
                  {state.emotion && <EmotionStatusBar emotion={state.emotion} />}
                  <div>
                    <h2 className="text-2xl font-headline font-bold">Your AI-curated playlist</h2>
                    <p className="text-muted-foreground flex items-center gap-2">
                      Based on your mood, we think you&apos;ll like this selection of{" "}
                      <span className="font-semibold text-primary">{state.genre}</span>{" "}
                      and <span className="font-semibold text-accent">{state.mood}</span> music.
                      {state.mood && <span className="text-xl">{moodEmojis[state.mood.toLowerCase()]}</span>}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                    {state.songs.map((song) => (
                      <SongCard key={song.id} song={song} />
                    ))}
                  </div>
                   <div className="mt-6 flex justify-center">
                    <Button variant="outline" onClick={() => setShowAnalysis(!showAnalysis)}>
                      <BarChart className="mr-2 h-4 w-4" />
                      {showAnalysis ? 'Hide' : 'Analyze'} Mood
                    </Button>
                  </div>
                  {showAnalysis && state.songs && (
                    <div className="mt-6">
                      <MoodAnalysis songs={state.songs} />
                    </div>
                  )}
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
