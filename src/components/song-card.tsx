import Image from "next/image";
import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Song } from "@/lib/music-data";
import { Youtube, Music } from "lucide-react";

export function SongCard({ song }: { song: Song }) {
  return (
    <Card className="flex flex-col overflow-hidden transition-transform duration-300 ease-in-out hover:-translate-y-1 hover:shadow-xl animate-in fade-in-0 zoom-in-95">
      <CardHeader className="p-0">
        <div className="relative aspect-square w-full">
          <Image
            src={song.imageUrl}
            alt={song.title}
            width={300}
            height={300}
            className="object-cover"
            data-ai-hint={song.imageHint}
          />
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-between p-4">
        <div>
          <h3 className="font-headline font-bold leading-tight">{song.title}</h3>
          <p className="text-sm text-muted-foreground">{song.artist}</p>
        </div>
      </CardContent>
      <CardFooter className="flex gap-2 p-4 pt-0">
        <Button asChild variant="outline" className="w-full">
          <Link href={song.youtubeUrl} target="_blank">
            <Youtube className="mr-2 h-4 w-4" />
            YouTube
          </Link>
        </Button>
        <Button asChild variant="outline" className="w-full">
          <Link href={song.spotifyUrl} target="_blank">
            <Music className="mr-2 h-4 w-4" />
            Spotify
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
