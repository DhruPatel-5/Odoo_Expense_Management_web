import React from 'react';
import { clsx } from 'clsx';

const Card = ({
  children,
  className = '',
  hover = false,
  ...props
}) => {
  const cardClasses = clsx(
    'card',
    hover && 'hover:shadow-md transition-shadow duration-200',
    className
  );

  return (
    <div className={cardClasses} {...props}>
      {children}
    </div>
  );
};

const CardHeader = ({ children, className = '' }) => (
  <div className={clsx('card-header', className)}>
    {children}
  </div>
);

const CardBody = ({ children, className = '' }) => (
  <div className={clsx('card-body', className)}>
    {children}
  </div>
);

const CardFooter = ({ children, className = '' }) => (
  <div className={clsx('card-footer', className)}>
    {children}
  </div>
);

Card.Header = CardHeader;
Card.Body = CardBody;
Card.Footer = CardFooter;

export default Card;
