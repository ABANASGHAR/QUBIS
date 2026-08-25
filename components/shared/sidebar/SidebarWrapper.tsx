import React from 'react';
import DesktopNav from './nav/DesktopNav';
import MobileNav from './nav/MobileNav';

type Props = React.PropsWithChildren<{object?: unknown}>;

const SidebarWrapper = ({children}: Props) => {
  return (
    <div className='h-full w-full p-4 flex flex-col lg:flex-row gap-4 overflow-hidden'>
        <DesktopNav />
        <main className='flex-1 lg:h-full w-full flex gap-4 overflow-hidden'>{children}</main>
        <MobileNav />
    </div>
  )
}

export default SidebarWrapper;