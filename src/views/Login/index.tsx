import { Button, Form, Input, useForm } from "paper-ink";
import { IconLock, IconUser } from "paper-ink/icons";
import { useNavigate } from "react-router-dom";
import { layoutConfig } from "@/layout/layoutConfig";
import styles from "./index.module.less";

export default function Login() {
  const navigate = useNavigate();
  const form = useForm({ defaultValues: { username: "", password: "" } });
  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <section className={styles.brandPanel}>
          <div className={styles.brandMark} aria-hidden>M</div>
          <div className={styles.brandName}>{layoutConfig.NAV_NAME}</div>
        </section>
        <section className={styles.formPanel}>
          <div className={styles.formHeader}>
            <h1 className={styles.title}>登录工作台</h1>
            <p className={styles.subTitle}>本地演示，输入任意示例账号与密码即可进入。</p>
          </div>
          <Form form={form} onSubmit={() => navigate("/demo")} autoComplete="off" className={styles.form}>
            <Form.Field name="username" label="用户名" required="请输入用户名">
              <Input prefix={<IconUser size={18} />} placeholder="用户名" />
            </Form.Field>
            <Form.Field name="password" label="密码" required="请输入密码">
              <Input.Password prefix={<IconLock size={18} />} placeholder="密码" />
            </Form.Field>
            <Button type="primary" htmlType="submit" block>进入演示</Button>
          </Form>
        </section>
      </div>
    </div>
  );
}
