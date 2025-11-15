'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { Button } from '@kit/ui/button';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';

interface BlogPaginationProps {
  currentPage: number;
  totalPages: number;
  basePath?: string;
}

export function BlogPagination({
  currentPage,
  totalPages,
  basePath = '/',
}: BlogPaginationProps) {
  const searchParams = useSearchParams();

  const createPageUrl = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (page === 1) {
      params.delete('page');
    } else {
      params.set('page', page.toString());
    }
    const queryString = params.toString();
    return `${basePath}${queryString ? `?${queryString}` : ''}`;
  };

  if (totalPages <= 1) {
    return null;
  }

  return (
    <nav className="flex items-center justify-center gap-2" aria-label="Pagination">
      <Button
        asChild
        variant="outline"
        size="sm"
        disabled={currentPage === 1}
        aria-label="Go to previous page"
      >
        <Link href={createPageUrl(currentPage - 1)}>
          <ChevronLeftIcon className="h-4 w-4" />
          <span className="sr-only">Previous</span>
        </Link>
      </Button>

      <div className="flex items-center gap-1">
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
          // Show first page, last page, current page, and pages around current
          const shouldShow =
            page === 1 ||
            page === totalPages ||
            (page >= currentPage - 1 && page <= currentPage + 1);

          if (!shouldShow) {
            // Show ellipsis
            if (page === currentPage - 2 || page === currentPage + 2) {
              return (
                <span key={page} className="px-2 py-1 text-muted-foreground">
                  ...
                </span>
              );
            }
            return null;
          }

          return (
            <Button
              key={page}
              asChild
              variant={currentPage === page ? 'default' : 'outline'}
              size="sm"
              aria-label={`Go to page ${page}`}
              aria-current={currentPage === page ? 'page' : undefined}
            >
              <Link href={createPageUrl(page)}>{page}</Link>
            </Button>
          );
        })}
      </div>

      <Button
        asChild
        variant="outline"
        size="sm"
        disabled={currentPage === totalPages}
        aria-label="Go to next page"
      >
        <Link href={createPageUrl(currentPage + 1)}>
          <span className="sr-only">Next</span>
          <ChevronRightIcon className="h-4 w-4" />
        </Link>
      </Button>
    </nav>
  );
}

