import { redirect } from 'next/navigation';

import pathsConfig from '~/config/paths.config';

/**
 * Redirect /home to blog homepage
 * This route exists for backward compatibility and settings access
 */
export default function HomePage() {
  redirect(pathsConfig.app.home);
}
