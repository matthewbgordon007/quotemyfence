'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const workspaceLinks = [
  {
    href: '/dashboard',
    label: 'Overview',
    icon: <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />,
  },
  {
    href: '/dashboard/customers',
    label: 'Leads',
    icon: <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />,
  },
  {
    href: '/dashboard/calculator',
    label: 'Quote',
    icon: <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 15.75V18m-7.5-6.75h.008v.008H8.25v-.008Zm0 2.25h.008v.008H8.25V13.5Zm0 2.25h.008v.008H8.25v-.008Zm0 2.25h.008v.008H8.25V18Zm2.498-6.75h.007v.008h-.007v-.008Zm0 2.25h.007v.008h-.007V13.5Zm0 2.25h.007v.008h-.007v-.008Zm0 2.25h.007v.008h-.007V18Zm2.504-6.75h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008V13.5Zm0 2.25h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008V18Zm2.498-6.75h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008V13.5ZM8.25 6h7.5v2.25h-7.5V6ZM12 2.25c-1.892 0-3.758.11-5.593.322C5.307 2.7 4.5 3.65 4.5 4.757V19.5a2.25 2.25 0 0 0 2.25 2.25h10.5A2.25 2.25 0 0 0 19.5 19.5V4.757c0-1.108-.806-2.057-1.907-2.185A48.507 48.507 0 0 0 12 2.25Z" />,
  },
  {
    href: '/dashboard/quote-template',
    label: 'Quote letter',
    icon: <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 7.5v9.75A2.25 2.25 0 0 1 17.25 19.5H6.75A2.25 2.25 0 0 1 4.5 17.25V6.75A2.25 2.25 0 0 1 6.75 4.5h7.5L19.5 9.75Zm-9 1.5h3m-3 3h6m-6 3h6" />,
  },
  {
    href: '/dashboard/layout',
    label: 'Draw',
    icon: <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-6v8.25m.503 3.498 4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 0 0-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0Z" />,
  },
  {
    href: '/dashboard/products',
    label: 'Products',
    icon: <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />,
  },
];

const suppliersNavLink = {
  href: '/dashboard/suppliers',
  label: 'Suppliers',
  icon: <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18a.75.75 0 0 1 .75-.75h6a.75.75 0 0 1 0 1.5H9a.75.75 0 0 1-.75-.75Zm.75-11.25a.75.75 0 0 0 0 1.5h6a.75.75 0 0 0 0-1.5H9ZM3 6.75A2.25 2.25 0 0 1 5.25 4.5h13.5A2.25 2.25 0 0 1 21 6.75v10.5A2.25 2.25 0 0 1 18.75 19.5H5.25A2.25 2.25 0 0 1 3 17.25V6.75Zm2.25-.75a.75.75 0 0 0-.75.75v10.5c0 .414.336.75.75.75h13.5a.75.75 0 0 0 .75-.75V6.75a.75.75 0 0 0-.75-.75H5.25Z" />,
};

const materialsNavLink = {
  href: '/dashboard/material-calculator',
  label: 'Materials',
  icon: <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 16h3.75m1.95-13.607a2.25 2.25 0 013.182 0l5.25 5.25a2.25 2.25 0 010 3.182l-9.193 9.192a2.25 2.25 0 01-1.091.645l-6.047 1.513a.75.75 0 01-.915-.915l1.513-6.047a2.25 2.25 0 01.645-1.091L16.5 7.5m-5.25-2.121 4.242 4.242" />,
};

const materialRequestsNavLink = {
  href: '/dashboard/material-requests',
  label: 'Requests',
  icon: <path strokeLinecap="round" strokeLinejoin="round" d="M9 3.75H6.912a2.25 2.25 0 0 0-2.15 1.588L2.35 13.177a2.25 2.25 0 0 0-.1.661V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18v-4.162c0-.224-.034-.447-.1-.661l-2.41-7.839a2.25 2.25 0 0 0-2.15-1.588H15M2.25 13.5h3.86a2.25 2.25 0 0 1 2.012 1.244l.256.512a2.25 2.25 0 0 0 2.013 1.244h3.218a2.25 2.25 0 0 0 2.013-1.244l.256-.512a2.25 2.25 0 0 1 2.013-1.244h3.859M12 3v8.25m0 0-3-3m3 3 3-3" />,
};

const businessLinks = [
  {
    href: '/dashboard/account',
    label: 'Account',
    icon: <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A18.933 18.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />,
  },
  {
    href: '/dashboard/billing',
    label: 'Billing',
    icon: <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5m-18 0h16.5A1.5 1.5 0 0 1 21.75 9.75v8.25a1.5 1.5 0 0 1-1.5 1.5H3.75a1.5 1.5 0 0 1-1.5-1.5V9.75a1.5 1.5 0 0 1 1.5-1.5Zm3 6h3.75" />,
    adminOnly: true,
  },
  {
    href: '/dashboard/users',
    label: 'Users',
    icon: <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />,
    adminOnly: true,
  },
  {
    href: '/dashboard/settings',
    label: 'Settings',
    icon: <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />,
    adminOnly: true,
  },
  {
    href: '/dashboard/sales-team',
    label: 'Team',
    icon: <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />,
    adminOnly: true,
  },
];

const supplierOverviewLink = {
  href: '/dashboard/supplier',
  label: 'Supplier home',
  icon: <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />,
};

const supplierToolLinks = [
  {
    href: '/dashboard/supplier/contractor-quotes',
    label: 'Contractor Quotes',
    icon: <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 3.75h-9A2.25 2.25 0 0 0 5.25 6v12A2.25 2.25 0 0 0 7.5 20.25h9A2.25 2.25 0 0 0 18.75 18V6A2.25 2.25 0 0 0 16.5 3.75ZM8.25 8.25h7.5m-7.5 3h7.5m-7.5 3h4.5" />,
  },
  {
    href: '/dashboard/supplier/contractor-management',
    label: 'Contractor Management',
    icon: <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.5a9.58 9.58 0 0 0 3.75.75c2.2 0 4.22-.74 5.81-1.99a4.5 4.5 0 0 0-8.22-2.78M15 19.5v-.3c0-1.08-.26-2.1-.72-3M15 19.5A12.7 12.7 0 0 1 9 21c-3.05 0-5.84-1.08-8-2.87v-.18a6.75 6.75 0 0 1 12.53-3.75M10.5 6.75a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" />,
  },
  {
    href: '/dashboard/material-calculator',
    label: 'Material calculator',
    icon: <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 16h3.75m1.95-13.607a2.25 2.25 0 013.182 0l5.25 5.25a2.25 2.25 0 010 3.182l-9.193 9.192a2.25 2.25 0 01-1.091.645l-6.047 1.513a.75.75 0 01-.915-.915l1.513-6.047a2.25 2.25 0 01.645-1.091L16.5 7.5m-5.25-2.121 4.242 4.242" />,
  },
];

const supplierNavLinks = [supplierOverviewLink, ...supplierToolLinks];

const ADMIN_ROLES = ['owner', 'admin'];

type NavLink = (typeof workspaceLinks)[number] & { adminOnly?: boolean };

function NavRows({
  links,
  pathname,
  isMobile,
}: {
  links: NavLink[];
  pathname: string;
  isMobile: boolean;
}) {
  return (
    <>
      {links.map((link) => {
        const disabled = 'disabled' in link && link.disabled;
        const isActive =
          !disabled &&
          (pathname === link.href ||
            (link.href !== '/dashboard' &&
              link.href !== '/dashboard/supplier' &&
              pathname.startsWith(link.href + '/')));
        if (isMobile) {
          const baseClass = `flex min-w-[4.25rem] shrink-0 flex-col items-center gap-1 rounded-2xl p-1.5 transition ${
            disabled
              ? 'cursor-not-allowed text-slate-400 opacity-50'
              : isActive
                ? 'text-[var(--dashboard-ink)]'
                : 'text-slate-500 hover:text-slate-800 active:bg-slate-100'
          }`;
          const content = (
            <>
              <span
                className="flex h-10 w-10 items-center justify-center rounded-xl"
                style={
                  isActive
                    ? {
                        background: 'var(--dashboard-soft)',
                        boxShadow: '0 1px 2px rgb(var(--dashboard-brand-rgb) / 0.12)',
                        border: '1px solid var(--dashboard-line)',
                      }
                    : undefined
                }
              >
                <svg
                  className={`h-6 w-6 ${isActive ? 'stroke-[2.25px]' : 'stroke-[1.5px]'}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  {link.icon}
                </svg>
              </span>
              <span
                className={`text-[9px] sm:text-[10px] tracking-tight ${disabled ? 'line-through' : ''} ${isActive ? 'font-semibold' : 'font-medium'}`}
              >
                {link.label}
              </span>
            </>
          );
          return disabled ? (
            <span key={link.href} className={baseClass} title="Coming soon">
              {content}
            </span>
          ) : (
            <Link key={link.href} href={link.href} className={baseClass}>
              {content}
            </Link>
          );
        }
        const baseClass = `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
          disabled
            ? 'cursor-not-allowed text-slate-400 opacity-60'
            : isActive
              ? 'shadow-sm'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
        }`;
        const content = (
          <>
            <svg
              className={`h-5 w-5 shrink-0 ${isActive ? 'stroke-[2.25px]' : 'stroke-2 text-slate-500'}`}
              style={isActive ? { color: 'var(--dashboard-ink)' } : undefined}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              {link.icon}
            </svg>
            <span className={disabled ? 'line-through' : ''}>{link.label}</span>
          </>
        );
        return disabled ? (
          <span key={link.href} className={baseClass} title="Coming soon">
            {content}
          </span>
        ) : (
          <Link
            key={link.href}
            href={link.href}
            className={baseClass}
            style={
              isActive
                ? {
                    background: 'var(--dashboard-soft)',
                    color: 'var(--dashboard-ink)',
                    boxShadow: '0 1px 2px rgb(var(--dashboard-brand-rgb) / 0.10)',
                    border: '1px solid var(--dashboard-line)',
                  }
                : undefined
            }
          >
            {content}
          </Link>
        );
      })}
    </>
  );
}

export function DashboardNav({
  slug,
  userRole,
  accountType = 'contractor',
  billingActive = true,
  isMobile = false,
}: {
  slug: string;
  userRole: string | null;
  accountType?: string | null;
  billingActive?: boolean;
  isMobile?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const isAdmin = userRole && ADMIN_ROLES.includes(userRole);
  const isSupplier = accountType === 'supplier';
  const filteredBusiness = businessLinks.filter((l) => !l.adminOnly || isAdmin);
  // Free (unpaid) contractor accounts only get Draw, Requests and Suppliers outside Business.
  const drawNavLink = workspaceLinks.find((l) => l.href === '/dashboard/layout')!;
  const freeDrawNavLink = { ...drawNavLink, label: 'Draw layout' };
  const byHref = Object.fromEntries(workspaceLinks.map((link) => [link.href, link]));
  const contractorWorkspace = (
    billingActive
      ? [
          byHref['/dashboard'],
          byHref['/dashboard/customers'],
          byHref['/dashboard/layout'],
          byHref['/dashboard/calculator'],
          materialsNavLink,
          byHref['/dashboard/products'],
          byHref['/dashboard/quote-template'],
          materialRequestsNavLink,
          suppliersNavLink,
        ]
      : [freeDrawNavLink, suppliersNavLink, materialRequestsNavLink]
  ) as NavLink[];
  const mobileLinks = (
    isSupplier
      ? ([...workspaceLinks, ...supplierNavLinks, ...filteredBusiness] as NavLink[])
      : ([...contractorWorkspace, ...filteredBusiness] as NavLink[])
  ) as NavLink[];

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push(isSupplier ? '/supplier/login' : '/login');
    router.refresh();
  }

  if (isMobile) {
    return (
      <nav className="no-scrollbar flex w-full items-stretch gap-1 overflow-x-auto px-2 py-2">
        <NavRows links={mobileLinks} pathname={pathname} isMobile />
        <button
          type="button"
          onClick={handleLogout}
          className="flex min-w-[64px] shrink-0 flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[10px] font-medium text-slate-500 hover:bg-red-50 hover:text-red-700"
        >
          <svg className="h-5 w-5 shrink-0 stroke-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
          </svg>
          Log out
        </button>
      </nav>
    );
  }

  return (
    <nav className="flex flex-col gap-6 p-3">
      <div>
        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {isSupplier ? 'Contractor workspace' : 'Workspace'}
        </p>
        <div className="flex flex-col gap-0.5">
          <NavRows
            links={(isSupplier ? workspaceLinks : contractorWorkspace) as NavLink[]}
            pathname={pathname}
            isMobile={false}
          />
        </div>
      </div>
      {isSupplier && (
        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-indigo-500">
            Supplier workspace
          </p>
          <div
            className="flex flex-col gap-0.5 rounded-xl p-1.5"
            style={{
              border: '1px solid var(--dashboard-line)',
              background: 'linear-gradient(135deg, rgb(var(--dashboard-brand-rgb) / 0.08), rgb(99 102 241 / 0.06))',
            }}
          >
            <NavRows links={supplierNavLinks as NavLink[]} pathname={pathname} isMobile={false} />
          </div>
        </div>
      )}
      {filteredBusiness.length > 0 && (
        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Business</p>
          <div className="flex flex-col gap-0.5">
            <NavRows links={filteredBusiness as NavLink[]} pathname={pathname} isMobile={false} />
          </div>
        </div>
      )}

      <div className="flex flex-col gap-1 border-t border-slate-100 pt-4">
        {slug && (
          <a
            href={`/estimate/${slug}/contact`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <svg className="h-5 w-5 shrink-0 stroke-2 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
            </svg>
            View quote page
          </a>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-700"
        >
          <svg className="h-5 w-5 shrink-0 stroke-2 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
          </svg>
          Log out
        </button>
      </div>
    </nav>
  );
}
