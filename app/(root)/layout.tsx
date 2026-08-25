import SidebarWrapper from '@/components/shared/sidebar/SidebarWrapper';
import React from 'react';
import { IncomingCallListener } from './_components/IncomingCallListener';

type Props = React.PropsWithChildren<{}>;

const Layout = ({children}: Props) => {
  return (
    <SidebarWrapper>
      <IncomingCallListener />
      {children}
    </SidebarWrapper>
  );
};

export default Layout;