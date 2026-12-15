import { screen } from '@testing-library/react';
import { mockApi } from '@/shared/testing/mock-api';
import { renderPage, testUser } from '@/shared/testing/render';
import { recipesSearchSchema } from '../search';
import { RecipesPage } from './recipes-page';

afterEach(() => {
  vi.unstubAllGlobals();
});

const meta = { page: 1, pageSize: 20, total: 1, totalPages: 1 };
const row = {
  variantId: 'v1',
  productName: 'Camiseta Titular',
  sku: 'CAM-S-ROJ',
  size: 'S',
  color: 'Rojo',
  lines: [
    {
      materialId: 'm1',
      materialName: 'Tela',
      unit: 'meter',
      quantityPerUnit: 1.25,
    },
    {
      materialId: 'm2',
      materialName: 'Hilo',
      unit: 'unit',
      quantityPerUnit: 2,
    },
  ],
};

function renderRecipes() {
  return renderPage(<RecipesPage />, {
    path: '/recipes',
    url: '/recipes',
    validateSearch: (search) => recipesSearchSchema.parse(search),
    user: testUser({ roles: ['production'] }),
  });
}

describe('RecipesPage', () => {
  it('lists the recipes already configured with their materials', async () => {
    mockApi({
      'GET /api/v1/recipes': () => ({ body: { data: [row], meta } }),
      'GET /api/v1/variants': () => ({ body: { data: [], meta } }),
    });
    renderRecipes();

    expect(await screen.findByText('Camiseta Titular')).toBeInTheDocument();
    expect(screen.getByText(/S · Rojo · CAM-S-ROJ/)).toBeInTheDocument();
    expect(screen.getByText(/Tela:/)).toBeInTheDocument();
    expect(screen.getByText(/Hilo:/)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Editar receta de Camiseta Titular/ }),
    ).toBeInTheDocument();
  });

  it('explains how to start when nothing is configured', async () => {
    mockApi({
      'GET /api/v1/recipes': () => ({
        body: { data: [], meta: { ...meta, total: 0, totalPages: 0 } },
      }),
      'GET /api/v1/variants': () => ({ body: { data: [], meta } }),
    });
    renderRecipes();

    expect(
      await screen.findByText(/Todavía no configuraste ninguna receta/),
    ).toBeInTheDocument();
  });
});
