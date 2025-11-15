import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { Button } from '@kit/ui/button';
import { Heading } from '@kit/ui/heading';

import { requireUserInServerComponent } from '~/lib/server/require-user-in-server-component';
import { CreatePostForm } from './_components/create-post-form';
import { withI18n } from '~/lib/i18n/with-i18n';

async function CreatePostPage() {
  // Require authentication - redirects to sign-in if not authenticated
  await requireUserInServerComponent();

  return (
    <div className="container mx-auto mt-4 max-w-4xl py-8">
      <div className="mb-6">
        <Button asChild variant="ghost" className="gap-2">
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
            Back to Posts
          </Link>
        </Button>
      </div>

      <Heading level={1} className="mb-8">
        Create New Post
      </Heading>

      <CreatePostForm />
    </div>
  );
}

export default withI18n(CreatePostPage);

