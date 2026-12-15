# CivicResolve on AWS EC2

This is a deployment guide for a synthetic-data portfolio demonstration, not a claim of production certification.

## 1. Cost and account check
Use the AWS Free account plan if your account is eligible. AWS lists eligible EC2 sizes in https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-free-tier-usage.html. The Free plan ends after six months or credit exhaustion, whichever occurs first. Verify credits, region, instance type, storage and public IPv4 eligibility in your console before creating anything. Do not upgrade to Paid or purchase a domain merely to test this project. Stop unused compute; attached storage and other resources can continue consuming credits. Terminate and remove unwanted volumes/snapshots when finished.

## 2. Launch a private demonstration server
In https://console.aws.amazon.com/ec2/:
- Select a region with an eligible instance type; Mumbai is a reasonable first choice for India if available.
- Choose the official Ubuntu Server 24.04 LTS x86_64 AMI, without Marketplace software fees.
- Prefer an eligible c7i-flex.large (2 vCPU, 4 GiB RAM) or another eligible x86_64 instance with enough memory. Do not assume availability. Small instances may fail building the Angular/Ionic bundles.
- Use an SSH key pair, default VPC/public subnet, public IPv4 as needed for SSH, and a modest gp3 root volume (20–30 GiB as a starting point; check account eligibility).
- Inbound security group: TCP 22 from your current IP only. Do not open 3000, 8000, 27017, 4200, 5173 or 5174. Leave 80/443 closed for the private demo.
- Keep the private key on your own device; never upload it to Git or share it.

Connect from PowerShell, replacing the placeholders:
```powershell
ssh -i "C:\path\to\key.pem" ubuntu@YOUR_EC2_PUBLIC_IP
```

## 3. Install the stack
On Ubuntu install Git and Docker Engine with the Compose plugin using https://docs.docker.com/engine/install/ubuntu/. Confirm `sudo docker compose version`. Use the official Docker installation steps; do not run untrusted installation scripts.

```bash
sudo apt update
sudo apt install -y git
git clone https://github.com/saikiran0563/CivicResolve.git
cd CivicResolve
umask 077
cp deploy/env.example .env.deploy
chmod 600 .env.deploy
nano .env.deploy
```
Set unique random values for both Mongo passwords, JWT secret and staff passwords. For example, use `openssl rand -hex 32` to generate each separately. Use staff emails you control or synthetic .test emails. Do not use your development passwords. Keep the default SITE_ADDRESS=http://localhost, PUBLIC_BIND=127.0.0.1 and blank ALLOWED_ORIGINS.

```bash
sudo docker compose --env-file .env.deploy -f compose.deploy.yaml --parallel 1 build
sudo docker compose --env-file .env.deploy -f compose.deploy.yaml up -d
sudo docker compose --env-file .env.deploy -f compose.deploy.yaml ps
curl --fail http://localhost/health
```

For errors, inspect the logs of the affected service. Never use down -v on a database you intend to retain. Initial Mongo user creation runs only on a fresh volume.

## 4. Connect privately from your Windows laptop
In a second PowerShell window:
```powershell
ssh -i "C:\path\to\key.pem" -N -L 8080:127.0.0.1:80 ubuntu@YOUR_EC2_PUBLIC_IP
```
Keep this window open. Visit http://localhost:8080/ in the browser. The browser sees a local origin, and traffic to EC2 travels through SSH. Check /citizen/, /admin/, /worker/ and /health. Test all three accounts, complaint assignment and real-time updates. This mode is not a publicly shareable website or a phone API.

## 5. Optional public HTTPS
Only if you have a hostname you control and wish to use public access: create DNS pointing to the instance, configure SITE_ADDRESS to the hostname (no scheme), PUBLIC_BIND=0.0.0.0 and ALLOWED_ORIGINS=https://YOUR_HOSTNAME,https://localhost (the latter only if using Android). Open security group 80 and 443, leave SSH restricted, and recreate the gateway and backend. Caddy obtains and renews a certificate when DNS, public reachability and certificate issuance work. Verify HTTPS before entering credentials. Keep all other ports closed. A changing public IP may require DNS updates. A purchased domain is not included in free hosting. Do not expose a real-data application until privacy, abuse prevention, backups and security review are complete.

## 6. Updates and shutdown
Use git pull and rebuild only changed services. For a frontend change rebuild gateway. For temporary shutdown, run `sudo docker compose --env-file .env.deploy -f compose.deploy.yaml down` (no -v) and stop EC2 in AWS; credits may still be consumed by storage or other resources. Monitor Billing and Cost Management. To remove the demonstration permanently, back up any data you need, terminate the instance, and verify volumes, snapshots and other billable resources are removed.
