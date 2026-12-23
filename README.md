# dsh-airflow-dag-doctor

Zero-token Apache Airflow DAG security & scheduler auditor: flags top-level Variable.get()/DB calls hammering the scheduler every 30s, catchup=True backfill storms, BashOperator interpolating dag_run.conf (shell injection!), missing execution_timeout, and missing retries.

Built for **DeepSeek Harness (`dsh`)**: zero npm dependencies, zero LLM tokens, owner-only API routes.

## Agent tools

- `airflow_dag_doctor_scan`: Scan Airflow Python DAGs for top-level Variable.get(), catchup=True, BashOperator dag_run.conf injection, missing execution_timeout, and missing retries.
- `airflow_dag_doctor_generate_dag`: Generate clean Airflow TaskFlow DAG with catchup=False & execution_timeout from 'dagId=daily_etl schedule=@daily timeoutMin=30'.

## Develop

```bash
npm run check
```

## License

MIT
