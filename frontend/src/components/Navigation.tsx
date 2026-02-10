'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navigation() {
  const pathname = usePathname();

  const links = [
    { href: '/', label: '홈' },
    { href: '/devices', label: '장비 관리' },
    { href: '/dashboard', label: '대시보드' },
    { href: '/alerts', label: '알림' },
    { href: '/analytics', label: '위협 분석' },
    { href: '/reports', label: '보고서' },
  ];

  return (
    <nav className="bg-blue-900 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center space-x-8 h-16">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`px-4 py-2 rounded transition-colors ${
                pathname === link.href
                  ? 'bg-blue-700 font-semibold'
                  : 'hover:bg-blue-800'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
