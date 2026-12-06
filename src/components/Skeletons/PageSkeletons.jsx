// Skeleton ระหว่างโหลดของแต่ละหน้า (ใช้ใน loading.jsx และตอน client ยังโหลดข้อมูล)
// โครงสร้างเลียนแบบ layout จริง เพื่อไม่ให้หน้ากระโดดตอนเนื้อหาจริงมาแทน
import Skeleton from "../Skeleton";

function Lines({ count = 3, tone = "dark", lastWidth = "w-2/3", className = "" }) {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: count }, (_, i) => (
        <Skeleton
          key={i}
          tone={tone}
          className={`h-4 ${i === count - 1 ? lastWidth : "w-full"}`}
        />
      ))}
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="mt-10 mb-2 mx-auto w-full max-w-75 2xl:max-w-330 md:min-h-100">
      <Skeleton className="h-50 md:h-44 lg:h-60 max-h-50 w-full rounded-lg" />
      <Skeleton className="h-3 w-20 mt-4 mx-2" />
      <div className="flex gap-1 mt-3 px-1">
        <Skeleton className="h-4 w-16 rounded-full" />
        <Skeleton className="h-4 w-12 rounded-full" />
      </div>
      <Skeleton className="h-6 w-4/5 mt-4 mx-2" />
      <Lines count={2} className="mt-3 px-2" />
    </div>
  );
}

export function ProjectsSkeleton() {
  return (
    <div className="bg-primary min-h-dvh" role="status" aria-label="Loading projects">
      <div className="pt-32 pb-section-gap-desktop max-w-container-max mx-auto px-margin-mobile md:px-gutter">
        <Skeleton className="h-12 md:h-16 w-full max-w-3xl" />
        <Skeleton className="h-12 md:h-16 w-2/3 max-w-xl mt-3" />
        <Lines count={2} className="mt-6 max-w-2xl" />
        <Skeleton className="h-10 w-full rounded-xl mt-17" />
        <div className="flex flex-wrap gap-2 mt-7 pl-5">
          {[16, 24, 20, 28, 18, 22].map((w, i) => (
            <Skeleton key={i} className="h-8 rounded-full" style={{ width: `${w * 4}px` }} />
          ))}
        </div>
        <div className="grid max-md:grid-cols-1 max-lg:grid-cols-3 lg:grid-cols-4 gap-x-6 px-5 mt-10">
          {Array.from({ length: 8 }, (_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function ProjectDetailSkeleton() {
  return (
    <div className="bg-primary min-h-dvh py-20" role="status" aria-label="Loading project">
      <section className="min-h-[80vh] flex flex-col justify-center items-center px-margin-mobile md:px-gutter">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-10 md:h-14 w-full max-w-2xl mt-6" />
        <Skeleton className="h-10 md:h-14 w-2/3 max-w-md mt-3" />
        <Skeleton className="h-4 w-28 mt-6" />
      </section>
      <section className="px-margin-mobile md:px-gutter max-w-container-max mx-auto -mt-20">
        <Skeleton className="w-full rounded-xl aspect-video" />
      </section>
      <section className="px-margin-mobile md:px-gutter max-w-container-max mx-auto mt-16 grid md:grid-cols-3 gap-8">
        <Lines count={5} className="md:col-span-2" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </section>
    </div>
  );
}

export function AboutSkeleton() {
  return (
    <div className="bg-surface-container-low min-h-dvh" role="status" aria-label="Loading about">
      <section className="py-section-gap-mobile md:py-section-gap-desktop px-margin-mobile md:px-gutter max-w-container-max mx-auto pt-32">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
          <div className="md:col-span-5">
            <Skeleton tone="light" className="aspect-4/5 w-full rounded-xl" />
          </div>
          <div className="md:col-span-7 space-y-6">
            <Skeleton tone="light" className="h-4 w-32" />
            <Skeleton tone="light" className="h-14 w-full max-w-lg" />
            <Lines tone="light" count={4} className="max-w-2xl" />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-8">
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton tone="light" className="h-3 w-16" />
                  <Skeleton tone="light" className="h-5 w-24" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <div className="bg-surface-container min-h-dvh" role="status" aria-label="Loading">
      <section className="max-w-container-max mx-auto px-margin-mobile md:px-gutter pt-32 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center min-h-screen">
        <div className="lg:col-span-5 space-y-4">
          <Skeleton tone="light" className="h-10 w-full max-w-md" />
          <Skeleton tone="light" className="h-10 w-3/4 max-w-sm" />
          <Lines tone="light" count={3} className="max-w-md pt-2" />
          <div className="flex gap-5 pt-6">
            <Skeleton tone="light" className="h-10 w-32 rounded-full" />
            <Skeleton tone="light" className="h-10 w-36 rounded-full" />
          </div>
        </div>
        <div className="lg:col-span-7">
          <Skeleton tone="light" className="aspect-square w-full max-w-160 mx-auto rounded-2xl" />
        </div>
      </section>
    </div>
  );
}
