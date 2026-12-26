import React from "react";

interface DashboardCardProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

const DashboardCard: React.FC<DashboardCardProps> = ({
  title,
  children,
  className = "",
}) => (
  <div className={`card ${className}`.trim()}>
    <h2 className="card__title">{title}</h2>
    {children}
  </div>
);

export default React.memo(DashboardCard);
