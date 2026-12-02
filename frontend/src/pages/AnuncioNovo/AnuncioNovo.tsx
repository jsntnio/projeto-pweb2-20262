import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { criarAnuncioThunk } from '../../features/anuncios/anunciosThunks'
import { limparDetalhe } from '../../features/anuncios/anunciosSlice'
import { FormAnuncio } from '../../components/FormAnuncio'
import type { NovoAnuncioPayload, EdicaoAnuncioPayload } from '../../types'

export function AnuncioNovo() {
    const dispatch = useAppDispatch()
    const navigate = useNavigate()

    const { carregando, erro } = useAppSelector((state) => state.anuncios)

    useEffect(() => {
        dispatch(limparDetalhe())
    }, [dispatch])

    async function handleSalvar(dados: NovoAnuncioPayload | EdicaoAnuncioPayload) {
        if ('fotosMantidas' in dados) return

        const anuncio = await dispatch(criarAnuncioThunk(dados)).unwrap()

        navigate(`/anuncios/${anuncio.id}`)
    }

    return (
        <FormAnuncio
            carregando={carregando}
            erro={erro}
            onSalvar={handleSalvar}
            onCancelar={() => navigate('/vendas')}
        />
    )
}