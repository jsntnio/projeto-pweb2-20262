import { useLayoutEffect, type ReactNode } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { FormAnuncio } from './FormAnuncio'
import { MockApiProvider } from '../../stories/MockApiProvider'
import { anuncioVendaMock, usuarioEduardo } from '../../stories/fixtures'

function EstadosMock({ children }: { children: ReactNode }) {
    useLayoutEffect(() => {
        const originalFetch = window.fetch

        window.fetch = async (input, init) => {
            const url = typeof input === 'string'
                ? input
                : input instanceof URL
                    ? input.toString()
                    : input.url

            if (url.includes('/api/estados-conservacao')) {
                return new Response(JSON.stringify([
                    { valor: 'novo', rotulo: 'Novo' },
                    { valor: 'seminovo', rotulo: 'Seminovo' },
                    { valor: 'usado', rotulo: 'Usado' },
                ]), {
                    status: 200,
                    headers: { 'Content-Type': 'application/json' },
                })
            }

            return originalFetch(input, init)
        }

        return () => {
            window.fetch = originalFetch
        }
    }, [])

    return <>{children}</>
}

const meta = {
    title: 'Components/FormAnuncio',
    component: FormAnuncio,
    decorators: [
        (Story) => (
            <EstadosMock>
                <MockApiProvider>
                    <Story />
                </MockApiProvider>
            </EstadosMock>
        ),
    ],
    args: {
        carregando: false,
        erro: null,
        onSalvar: async () => {},
        onCancelar: () => {},
    },
} satisfies Meta<typeof FormAnuncio>

export default meta

type Story = StoryObj<typeof meta>

export const Criacao: Story = {}

export const Edicao: Story = {
    args: {
        anuncio: {
            ...anuncioVendaMock,
            descricao: 'Notebook em bom estado de conservação.',
            localEntrega: 'Bloco de Informática',
            anunciante: usuarioEduardo,
            atualizadoEm: new Date().toISOString(),
            fotos: [
                {
                    id: 1,
                    url: anuncioVendaMock.capaUrl,
                    capa: true,
                },
            ],
        },
    },
}

export const Carregando: Story = {
    args: {
        carregando: true,
    },
}

export const ComErro: Story = {
    args: {
        erro: 'Não foi possível salvar o anúncio.',
    },
}