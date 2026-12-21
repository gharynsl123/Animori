export default function LoadingAnime() {
  return (
    <main>
      <div className="h-56 sm:h-72 md:h-80 w-full skeleton rounded-none" />
      <div className="container-shell -mt-20 sm:-mt-28 relative pb-12">
        <div className="flex flex-col md:flex-row gap-6 md:gap-8">
          <div className="w-44 sm:w-56 mx-auto md:mx-0">
            <div className="skeleton aspect-[3/4] w-full rounded-2xl" />
          </div>
          <div className="flex-1 pt-2 md:pt-10 space-y-4">
            <div className="skeleton h-8 w-2/3" />
            <div className="skeleton h-4 w-1/3" />
            <div className="skeleton h-24 w-full" />
            <div className="skeleton h-40 w-full" />
          </div>
        </div>
      </div>
    </main>
  );
}
