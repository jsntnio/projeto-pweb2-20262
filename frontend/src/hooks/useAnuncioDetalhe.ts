import { useEffect, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { buscarAnuncioThunk } from '../features/anuncios/anunciosThunks'
import { limparDetalhe } from '../features/anuncios/anunciosSlice'

export function useAnuncioDetalhe(id: number) {
    const dispatch = useAppDispatch()

    const { detalhe, carregando, erro } = useAppSelector(
        (state) => state.anuncios
    )

    const [idCarregado, setIdCarregado] = useState<number | null>(null)

    useEffect(() => {
        let ativo = true

        dispatch(limparDetalhe())

        dispatch(buscarAnuncioThunk(id))
            .finally(() => {
                if (ativo) setIdCarregado(id)
            })

        return () => {
            ativo = false
        }
    }, [dispatch, id])

    return {
        detalhe: detalhe?.id === id ? detalhe : null,
        carregando: carregando || idCarregado !== id,
        erro,
    }
}