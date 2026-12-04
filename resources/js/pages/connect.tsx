import PageHeader from '@/components/user/PageHeader';
import Platform from '@/components/user/Platform';
import MainLayout from '@/layouts/MainLayout';
import { Head, Link } from '@inertiajs/react';

const TASKS = [
  { href: '/convert', title: 'Convert', text: 'Copy a playlist from one service to another.' },
  { href: '/sync', title: 'Sync', text: 'Bring one playlist up to date with another.' },
  { href: '/builder', title: 'Build', text: 'Pick tracks and create the same playlist everywhere.' },
];

export default function Dashboard() {
  return (
    <MainLayout>
      <Head title="Dashboard" />
      <PageHeader title="Dashboard" description="Connect your services, then convert, sync or build a playlist." />

      <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-6">
          <Platform />
        </div>

        <section className="lg:col-span-5 lg:col-start-8">
          <h2 className="text-2xl font-bold">What do you want to do?</h2>
          <ul className="mt-6 divide-y divide-border border-y border-border">
            {TASKS.map((task) => (
              <li key={task.href}>
                <Link href={task.href} className="block py-4 hover:bg-accent">
                  <span className="text-lg font-medium underline-offset-4 hover:underline">{task.title}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">{task.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </MainLayout>
  );
}
