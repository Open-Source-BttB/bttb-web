'use client'

import type { LinkStat } from '@/lib/api/email-report-types'
import { Badge, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/ui-kit'
import { ArrowTopRightOnSquareIcon } from '@heroicons/react/24/outline'

interface EmailReportLinksTableProps {
  links: LinkStat[]
}

export function EmailReportLinksTable({ links }: EmailReportLinksTableProps) {
  if (links.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-slate-50 px-4 py-6 text-center dark:border-slate-700 dark:bg-slate-800">
        <p className="text-sm text-slate-500 dark:text-slate-400">No tracked links for this campaign.</p>
      </div>
    )
  }

  return (
    <div className="rounded-lg border border-gray-200 px-3 dark:border-slate-700">
      <Table dense>
        <TableHead>
          <TableRow>
            <TableHeader>URL</TableHeader>
            <TableHeader>Type</TableHeader>
            <TableHeader className="text-right">Unique Clicks</TableHeader>
            <TableHeader className="text-right">Total Clicks</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          {links.map((link, idx) => (
            <TableRow key={idx}>
              <TableCell className="max-w-[400px]">
                {link.isAuth ? (
                  <span className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300" title={link.url}>
                    <span className="truncate">{link.url}</span>
                  </span>
                ) : (
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                    title={link.url}
                  >
                    <span className="truncate">{link.url}</span>
                    <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5 shrink-0" />
                  </a>
                )}
              </TableCell>
              <TableCell>
                {link.isAuth ? <Badge color="amber">Auth</Badge> : <Badge color="zinc">Public</Badge>}
              </TableCell>
              <TableCell className="text-right">{link.uniqueClicks}</TableCell>
              <TableCell className="text-right">{link.totalClicks}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
