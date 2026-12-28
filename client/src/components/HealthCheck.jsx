import { useEffect, useState } from 'react'
import { getHealthCheck } from '../services/healthService.js'

function HealthCheck() {
    const [health, setHealth] = useState(null)
    const [error, setError] = useState(null)
    const [loading, setLoading] = useState(true)
    useEffect(() => {
        getHealthCheck()
            .then(response => {
                setHealth(response.data)
            })
            .catch(error => {
                setError(error)
            }).finally(() => setLoading(false))
    }, [])

    if(loading) {
        return <p>Checking the api connection.....</p>
    }
    if(error) {
        return <p>Error: {error.message}</p>
    }
    const message = 'FARM-LINK HEALTH CHECK!!'
    return (
        <div>
            <p>{message}</p>
            <pre>
                {JSON.stringify(health, null, 2)}
            </pre>
        </div>
    )
}

export default HealthCheck
