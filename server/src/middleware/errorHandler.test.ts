import { expect } from 'chai';
import sinon from 'sinon';
import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';

import { NotFoundError } from '../errors/AppError';

import { errorHandler } from './errorHandler';

function fakeReqRes() {
  const log = { error: sinon.stub() };
  const json = sinon.stub();
  const status = sinon.stub().returns({ json });
  return {
    req: { log } as unknown as Request,
    res: { status } as unknown as Response,
    next: sinon.stub() as unknown as NextFunction,
    log,
    status,
    json,
  };
}

describe('errorHandler middleware', () => {
  it('maps an App error', () => {
    const { req, res, next, status, json } = fakeReqRes();

    errorHandler(new NotFoundError('Note not found'), req, res, next);

    expect(status.calledWith(404)).to.equal(true);
    expect(json.firstCall.args[0]).to.deep.equal({
      error: { code: 'NOT_FOUND', message: 'Note not found' },
    });
  });

  it('maps a ZodError to status400', () => {
    const { req, res, next, status, json } = fakeReqRes();
    const result = z.object({ email: z.string() }).safeParse({});

    errorHandler(result.error, req, res, next);

    expect(status.calledWith(400)).to.equal(true);
    expect(json.firstCall.args[0].error.code).to.equal('VALIDATION_ERROR');
  });

  it('maps malformed JSON to status 400', () => {
    const { req, res, next, status, json } = fakeReqRes();

    errorHandler({ type: 'entity.parse.failed' }, req, res, next);

    expect(status.calledWith(400)).to.equal(true);
    expect(json.firstCall.args[0].error.message).to.equal('Malformed JSON body');
  });

  it('maps an over sized body to status 413', () => {
    const { req, res, next, status, json } = fakeReqRes();

    errorHandler({ type: 'entity.too.large' }, req, res, next);

    expect(status.calledWith(413)).to.equal(true);
    expect(json.firstCall.args[0].error.code).to.equal('PAYLOAD_TOO_LARGE');
  });

  it('maps an unsupported charset to status 415', () => {
    const { req, res, next, status, json } = fakeReqRes();

    errorHandler({ type: 'charset.unsupported' }, req, res, next);

    expect(status.calledWith(415)).to.equal(true);
    expect(json.firstCall.args[0].error.code).to.equal('UNSUPPORTED_MEDIA_TYPE');
  });

  it('maps a Mongo duplicate key error to status 409', () => {
    const { req, res, next, status, json } = fakeReqRes();

    errorHandler({ code: 11000 }, req, res, next);

    expect(status.calledWith(409)).to.equal(true);
    expect(json.firstCall.args[0].error.code).to.equal('CONFLICT');
  });

  it('returns a generic 500', () => {
    const { req, res, next, status, json, log } = fakeReqRes();

    errorHandler(new Error('db password leaked'), req, res, next);

    expect(status.calledWith(500)).to.equal(true);
    expect(json.firstCall.args[0]).to.deep.equal({
      error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' },
    });
    expect(log.error.calledOnce).to.equal(true);
  });

  it('does not log 4xx errors', () => {
    const { req, res, next, log } = fakeReqRes();

    errorHandler(new NotFoundError(), req, res, next);

    expect(log.error.called).to.equal(false);
  });
});
