import { ImgHTMLAttributes } from 'react';

export default function ApplicationLogo({
    className,
    ...props
}: Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'>) {
    return (
        <img
            src="/logo-ind.png"
            alt="Instituto Nicaragüense de Deportes"
            className={`object-contain ${className ?? ''}`}
            {...props}
        />
    );
}
