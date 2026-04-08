import { Router, type IRouter } from "express";
import healthRouter from "./health";
import designsRouter from "./designs/index";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/designs", designsRouter);

export default router;
