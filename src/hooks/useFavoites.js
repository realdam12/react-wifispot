import React from 'react'


const STORAGE_KEY = 'wifi-spot-favorites'

const getStoredFavorites = () => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY)

        return raw ? JSON.parse(raw) : []
    } catch (error) {
        return []
    }
}

export const isSameSpot = (a, b) => {
    a?.name == b?.name &&
        a?.lat == b?.lat &&
        a?.lng == b?.lng
}


const useFavorites = () => {
    return (
        <div>useFavorites</div>
    )
}

export default useFavorites