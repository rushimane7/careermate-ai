import docker
import os
import tempfile

# Docker क्लायंट इनिशियलाइज करा
client = docker.from_env()

def run_code_in_sandbox(code, language, input_data, time_limit=5):
    if language.lower() != 'python':
        return {"status": "Error", "message": "Currently, only Python is supported in the secure sandbox."}

    try:
        # तात्पुरती डिरेक्टरी तयार करा
        with tempfile.TemporaryDirectory() as temp_dir:
            file_path = os.path.join(temp_dir, 'main.py')

            # युजरचा कोड फाईलमध्ये सेव्ह करा
            with open(file_path, 'w') as f:
                f.write(code)

            # डोकर कंटेनर रन करा (मेमरी, टाइम आणि नेटवर्क लिमिटसह)
            container = client.containers.run(
                image="python:3.9-slim",
                command=["sh", "-c", f"echo '{input_data}' | python main.py"],
                volumes={temp_dir: {'bind': '/app', 'mode': 'ro'}},
                working_dir='/app',
                network_disabled=True, # नेटवर्क बंद
                mem_limit='128m',      # फक्त १२८MB रॅम
                cpu_period=100000,
                cpu_quota=50000,       # ५०% CPU
                timeout=time_limit,    # वेळेची मर्यादा
                remove=True,
                stderr=True
            )

            return {"status": "Success", "output": container.decode('utf-8').strip()}

    except docker.errors.ContainerError as e:
        # रनटाइम एरर (उदा. ZeroDivisionError)
        return {"status": "Runtime Error", "message": e.stderr.decode('utf-8').strip()}
    except docker.errors.APIError as e:
        return {"status": "System Error", "message": str(e)}
    except Exception as e:
        return {"status": "Time Limit Exceeded", "message": "Execution took too long."}
