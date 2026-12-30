import { expect } from 'chai';
import sinon from 'sinon';
import type { Request, Response } from 'express';

import { NotFoundError } from '../errors/AppError';

import { notFound } from './notFound';

describe('notFound middleware', () => {
  it('passes a NotFoundError to next', () => {
    const next = sinon.spy();

    notFound({} as Request, {} as Response, next);

    expect(next.calledOnce).to.equal(true);
    const err = next.firstCall.args[0];
    expect(err).to.be.instanceOf(NotFoundError);
    expect(err.status).to.equal(404);
    expect(err.code).to.equal('NOT_FOUND');
  });
});
