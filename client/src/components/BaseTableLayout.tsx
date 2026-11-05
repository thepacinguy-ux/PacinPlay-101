import type { ReactNode } from "react";

type BaseTableLayoutProps = {
  opponents: ReactNode;
  table: ReactNode;
  actions: ReactNode;
};

export function BaseTableLayout({ opponents, table, actions }: BaseTableLayoutProps) {
  return (
    <div className="base-table-layout">
      <section className="base-opponents-row" aria-label="Virtual Opponent expressions">
        <div className="base-row-heading"><span>VIRTUAL OPPONENTS</span><small>LIVE EXPRESSIONS · TAP A FACE TO EXAMINE</small></div>
        <div className="base-opponents-scroller">{opponents}</div>
      </section>
      <section className="base-felt-row" aria-label="Community table">{table}</section>
      <section className="base-actions-row" aria-label="Hand actions and chip controls">{actions}</section>
    </div>
  );
}
