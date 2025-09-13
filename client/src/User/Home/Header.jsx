import React from 'react'
import { useSelector } from 'react-redux'
const Header = () => {
  const { name } = useSelector((store) => store.user.clientUser?.[0] || {}); 
  if(name)
  return (
    <div>
    
    </div>
  )
}

export default Header
