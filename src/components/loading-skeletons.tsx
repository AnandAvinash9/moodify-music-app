import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function SongSkeletonCard() {
  return (
    <Card className="flex flex-col overflow-hidden">
      <Skeleton className="aspect-square w-full" />
      <CardContent className="flex-1 p-4">
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="mt-2 h-4 w-3/5" />
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Skeleton className="h-10 w-full" />
      </CardFooter>
    </Card>
  );
}

export function RecommendationSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="mt-2 h-5 w-3/4" />
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {[...Array(8)].map((_, i) => (
          <SongSkeletonCard key={i} />
        ))}
      </div>
    </div>
  );
}
