    'use client';

    interface Props {
      tag: string;
    }

    export default function VibeTag({ tag }: Props) {
      return (
        <span className="inline-block px-3 py-1 bg-accent text-white text-sm rounded-full">
          {tag}
        </span>
      );
    }
  