'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@kit/ui/button';
import { Input } from '@kit/ui/input';
import { Label } from '@kit/ui/label';
import { Textarea } from '@kit/ui/textarea';
import { Alert, AlertDescription } from '@kit/ui/alert';

import { useCreatePost } from '~/lib/hooks/use-create-post';
import { createPostSchema, type CreatePostFormData } from './post-form-schema';

export function CreatePostForm() {
  const router = useRouter();
  const createPostMutation = useCreatePost();
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreatePostFormData>({
    resolver: zodResolver(createPostSchema),
  });

  const onSubmit = async (data: CreatePostFormData) => {
    try {
      setError(null);
      await createPostMutation.mutateAsync({
        title: data.title,
        body: data.body,
        excerpt: data.excerpt || undefined,
      });
      // Navigation happens in the mutation's onSuccess callback
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to create post';
      setError(errorMessage);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input
          id="title"
          {...register('title')}
          placeholder="Enter post title"
          disabled={isSubmitting}
          aria-invalid={errors.title ? 'true' : 'false'}
        />
        {errors.title && (
          <p className="text-sm text-destructive" role="alert">
            {errors.title.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="body">Body *</Label>
        <Textarea
          id="body"
          {...register('body')}
          placeholder="Enter post content"
          rows={12}
          disabled={isSubmitting}
          aria-invalid={errors.body ? 'true' : 'false'}
        />
        {errors.body && (
          <p className="text-sm text-destructive" role="alert">
            {errors.body.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="excerpt">Excerpt (optional)</Label>
        <Textarea
          id="excerpt"
          {...register('excerpt')}
          placeholder="Enter a short excerpt (optional, will be generated from body if not provided)"
          rows={3}
          disabled={isSubmitting}
          aria-invalid={errors.excerpt ? 'true' : 'false'}
        />
        {errors.excerpt && (
          <p className="text-sm text-destructive" role="alert">
            {errors.excerpt.message}
          </p>
        )}
        <p className="text-sm text-muted-foreground">
          If not provided, the first 200 characters of the body will be used as
          the excerpt.
        </p>
      </div>

      <div className="flex gap-4">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating...' : 'Create Post'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

