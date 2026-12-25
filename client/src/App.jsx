import {BrowserRouter as Router, Routes, Route} from "react-router-dom";
import { useEffect, useState } from 'react'
import api from './utils/apiConfig.js'


function HealthCheck() {
    const [health, setHealth] = useState(null)
    const [error, setError] = useState(null)
    const [loading, setLoading] = useState(true)
    useEffect(() => {
        api.get('/health')
        .then(response => {
            setHealth(response.data)
        })
        .catch(error => {
            setError(error)
        }).finally(() => setLoading(false))
    }, [])

    if(loading) {
        return <p>Loading..., checking the api connection</p>
    }
    if(error) {
        return <p>Error: {error.message}</p>
    }
    return (
        <div>
            <p>FARMLINK HEALTH CHECK !!</p>
            <pre>
                {JSON.stringify(health, null, 2)}
            </pre>
        </div>
    )

}

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<HealthCheck />} />
            </Routes>
        </Router>
    )
}

export default App;