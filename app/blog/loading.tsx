import { Skeleton } from "@/components/ui/skeleton";

export default function BlogLoading() {
  return (
    <main className="bg-background min-h-screen py-10 pt-4">
      <div className="w-full mx-auto space-y-8 pb-12 box-border">
        <header className="space-y-4">
          <Skeleton className="h-10 w-40" />
          <Skeleton className="h-4 w-72 max-w-full" />
          <Skeleton className="h-10 w-full max-w-md" />
        </header>
        <div className="space-y-6">
          {Array.from({ length: 5 }).map((_, index) => (
            <article key={index} className="space-y-3 border-b border-border pb-6">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-7 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-28" />
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
