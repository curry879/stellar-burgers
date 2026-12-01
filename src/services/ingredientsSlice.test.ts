import { ingredientsReducer, fetchIngredients } from './ingredientsSlice';

import type { TIngredient } from '../utils/types';

const initialState = {
  ingredients: [],
  isLoading: false,
  error: null,
};

const mockIngredient: TIngredient = {
  _id: '1',
  name: 'Тестовая булка',
  type: 'bun',
  proteins: 10,
  fat: 10,
  carbohydrates: 20,
  calories: 100,
  price: 200,
  image: 'image.png',
  image_mobile: 'image-mobile.png',
  image_large: 'image-large.png',
};

describe('ingredientsReducer', () => {
  test('returns initial state for unknown action', () => {
    const state = ingredientsReducer(undefined, {
      type: 'UNKNOWN',
    });

    expect(state).toEqual(initialState);
  });

  test('handles fetchIngredients.pending', () => {
    const previousState = {
      ...initialState,
      error: 'Ошибка загрузки',
    };

    const state = ingredientsReducer(
      previousState,
      fetchIngredients.pending('requestId', undefined)
    );

    expect(state.isLoading).toBe(true);
    expect(state.error).toBeNull();
    expect(state.ingredients).toEqual([]);
  });

  test('handles fetchIngredients.fulfilled', () => {
    const previousState = {
      ...initialState,
      isLoading: true,
    };

    const state = ingredientsReducer(
      previousState,
      fetchIngredients.fulfilled([mockIngredient], 'requestId', undefined)
    );

    expect(state.isLoading).toBe(false);
    expect(state.ingredients).toEqual([mockIngredient]);
    expect(state.error).toBeNull();
  });

  test('handles fetchIngredients.rejected', () => {
    const previousState = {
      ...initialState,
      isLoading: true,
    };

    const state = ingredientsReducer(
      previousState,
      fetchIngredients.rejected(new Error('Ошибка сервера'), 'requestId', undefined)
    );

    expect(state.isLoading).toBe(false);
    expect(state.error).toBe('Ошибка сервера');
    expect(state.ingredients).toEqual([]);
  });

  test('uses default error message when message is missing', () => {
    const state = ingredientsReducer(
      {
        ...initialState,
        isLoading: true,
      },
      {
        type: fetchIngredients.rejected.type,
        error: {},
      }
    );

    expect(state.isLoading).toBe(false);
    expect(state.error).toBe('Ошибка загрузки ингредиентов');
  });
});
