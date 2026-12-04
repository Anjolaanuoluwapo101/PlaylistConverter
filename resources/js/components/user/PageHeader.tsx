import React from 'react';

interface PageHeaderProps {
    title: string;
    description: string;
    className?: string;
}

const PageHeader: React.FC<PageHeaderProps> = ({ title, description, className = '' }) => (
    <div className={`mb-10 ${className}`}>
        <h1 className="text-4xl font-extrabold leading-[1.05] sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-[60ch] text-lg text-muted-foreground">{description}</p>
    </div>
);

export default PageHeader;
