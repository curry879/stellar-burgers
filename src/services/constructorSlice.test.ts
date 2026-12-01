import {
  constructorReducer,
  addIngredient,
  removeIngredient,
  moveIngredient,
  clearConstructor,
} from './constructorSlice';

import type {
  TIngredient,
  TConstructorIngredient,
  TConstructorState,
} from '../utils/types';

const initialState: TConstructorState = {
  bun: null,
  ingredients: [],
};

const mockBun: TIngredient = {
  _id: '1',
  name: 'Тестовая булка',
  type: 'bun',
  proteins: 10,
  fat: 10,
  carbohydrates: 20,
  calories: 100,
  price: 200,
  image: 'bun.png',
  image_mobile: 'bun-mobile.png',
  image_large: 'bun-large.png',
};

const mockIngredient: TIngredient = {
  ...mockBun,
  _id: '2',
  name: 'Тестовая начинка',
  type: 'main',
};

const firstIngredient: TConstructorIngredient = {
  ...mockIngredient,
  id: 'first',
};

const secondIngredient: TConstructorIngredient = {
  ...mockIngredient,
  id: 'second',
};

describe('constructorReducer', () => {
  test('returns initial state for unknown action', () => {
    const state = constructorReducer(undefined, {
      type: 'UNKNOWN',
    });

    expect(state).toEqual(initialState);
  });

  test('adds bun to constructor', () => {
    const action = addIngredient(mockBun);

    const state = constructorReducer(initialState, action);

    expect(state.bun).toEqual(action.payload);
    expect(state.ingredients).toEqual([]);
  });

  test('replaces previously selected bun', () => {
    const previousState: TConstructorState = {
      bun: {
        ...mockBun,
        id: 'old-bun',
      },
      ingredients: [],
    };

    const newBun: TIngredient = {
      ...mockBun,
      _id: '3',
      name: 'Новая булка',
    };

    const action = addIngredient(newBun);

    const state = constructorReducer(previousState, action);

    expect(state.bun).toEqual(action.payload);
    expect(state.ingredients).toEqual([]);
  });

  test('adds ingredient to constructor', () => {
    const action = addIngredient(mockIngredient);

    const state = constructorReducer(initialState, action);

    expect(state.ingredients).toEqual([action.payload]);
    expect(state.ingredients[0].id).toBeDefined();
    expect(state.bun).toBeNull();
  });

  test('adds identical ingredients with unique ids', () => {
    const firstAction = addIngredient(mockIngredient);
    const secondAction = addIngredient(mockIngredient);

    const firstState = constructorReducer(initialState, firstAction);

    const state = constructorReducer(firstState, secondAction);

    expect(state.ingredients).toHaveLength(2);

    expect(state.ingredients[0].id).not.toBe(state.ingredients[1].id);
  });

  test('removes ingredient by id', () => {
    const previousState: TConstructorState = {
      bun: null,
      ingredients: [firstIngredient, secondIngredient],
    };

    const state = constructorReducer(previousState, removeIngredient('first'));

    expect(state.ingredients).toEqual([secondIngredient]);
  });

  test('moves ingredient to another position', () => {
    const previousState: TConstructorState = {
      bun: null,
      ingredients: [firstIngredient, secondIngredient],
    };

    const state = constructorReducer(previousState, moveIngredient({ from: 0, to: 1 }));

    expect(state.ingredients).toEqual([secondIngredient, firstIngredient]);
  });

  test('does not move ingredient with invalid indexes', () => {
    const previousState: TConstructorState = {
      bun: null,
      ingredients: [firstIngredient, secondIngredient],
    };

    const state = constructorReducer(previousState, moveIngredient({ from: 0, to: 5 }));

    expect(state).toEqual(previousState);
  });

  test('clears constructor', () => {
    const previousState: TConstructorState = {
      bun: {
        ...mockBun,
        id: 'bun',
      },
      ingredients: [firstIngredient, secondIngredient],
    };

    const state = constructorReducer(previousState, clearConstructor());

    expect(state).toEqual(initialState);
  });
});
