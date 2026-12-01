import React from "react";
import Link from "next/link";
import Image from "next/image";
import { canOptimizeImage } from "@/lib/utils";
import { ArrowRight } from "lucide-react";
import styles from "./BlogCard.module.css";

interface BlogProps {
  slug: string;
  title: string;
  image: string;
  excerpt: string;
  category: string;
  date: string;
}

export function BlogCard({
  slug,
  title,
  image,
  excerpt,
  category,
  date,
}: BlogProps) {
  return (
    <article className={styles.card}>
      <Link href={`/blogs/${slug}`} className={styles.imageWrapper}>
        <Image
          src={image}
          alt={title}
          fill
          className={styles.image}
          sizes="(max-width: 768px) 100vw, 33vw"
          unoptimized={!canOptimizeImage(image)}
        />
        <span className={styles.category}>{category}</span>
      </Link>
      <div className={styles.content}>
        <span className={styles.date}>{date}</span>
        <h3 className={styles.title}>
          <Link
            href={`/blogs/${slug}`}
            className="hover:text-[var(--accent-primary)] transition-colors"
          >
            {title}
          </Link>
        </h3>
        <p className={styles.excerpt}>{excerpt}</p>
        <Link href={`/blogs/${slug}`} className={styles.link}>
          Read Article <ArrowRight size={16} />
        </Link>
      </div>
    </article>
  );
}
