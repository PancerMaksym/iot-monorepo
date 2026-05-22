import Link from 'next/link'
import * as React from 'react'
import '@/styles/header.scss'
const Header = () => {

    return (
        <header>
            <Link href={'/'}>Main</Link>
            <Link href={'/login'}>Login</Link>
        </header>
    )
}

export default Header