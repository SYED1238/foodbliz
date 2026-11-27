import React from "react";

interface SectionContainerProps {
  id?: string;
  children: React.ReactNode;
  className?: string;
}

export function SectionContainer({
  id,
  children,
  className = "",
}: SectionContainerProps) {
  return (
    <section
      id={id}
      className={`mx-auto w-full max-w-[1260px] scroll-mt-24 px-4 sm:scroll-mt-28 sm:px-8 lg:px-10 ${className}`}
    >
      {children}
    </section>
  );
}
