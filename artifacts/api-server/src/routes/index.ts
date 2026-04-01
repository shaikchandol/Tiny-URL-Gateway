import { Router, type IRouter } from "express";
import healthRouter from "./health";
import urlsRouter from "./urls";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(urlsRouter);
router.use(statsRouter);

export default router;
